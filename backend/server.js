const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');
const { ZenEngine } = require('@gorules/zen-engine');
const { dbRun, dbGet, getNextSequence } = require('./db');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// Initialize Zen Engine with our JDM config
const engine = new ZenEngine();
const decisionContent = fs.readFileSync(path.join(__dirname, 'registration-flow.json'));
let engineDecision;
try {
  engineDecision = engine.createDecision(decisionContent);
} catch(e) {
  console.error("Failed to compile decision flow:", e);
}

app.post('/api/patients/register', async (req, res) => {
  try {
    const patientData = req.body;

    // 1. Check for duplicates (Phone, Email, Identity Number)
    let dupQuery = 'SELECT mrn FROM patients WHERE phone = ? OR identity_number = ?';
    let dupParams = [patientData.phone, patientData.identityNumber];
    
    if (patientData.email) {
      dupQuery += ' OR email = ?';
      dupParams.push(patientData.email);
    }

    const dupRecord = await dbGet(dupQuery, dupParams);
    
    const isDuplicate = !!dupRecord;
    const existingMrn = isDuplicate ? dupRecord.mrn : null;

    // 2. Determine Next MRN Sequence in advance (only actually using it if valid)
    const currentYear = new Date().getFullYear();
    // We only bump the sequence if we are actually committing, 
    // but for the sake of the engine getting the number, we might just get the current.
    // However, to avoid gaps on validation failures, it's better to run validation FIRST.
    // BUT user requested it in a single JDM graph! We will pass the next sequence,
    // if engine says success, we run the sequence increment.
    
    // So we fetch what WOULD be the next sequence.
    let seqRow = await dbGet('SELECT last_value FROM mrn_sequence WHERE year = ?', [currentYear]);
    let nextMrnNumber = seqRow ? seqRow.last_value + 1 : 1;

    // 3. Execute Zen Engine Decision Flow
    const evaluationParams = {
      patient: patientData,
      context: {
        isDuplicate,
        existingMrn,
        nextMrnNumber
      }
    };

    const result = await engineDecision.evaluate(evaluationParams);
    
    // The result from Zen Engine
    const finalResult = result.result; 
    console.log("Evaluation Result from Zen Engine:", JSON.stringify(finalResult, null, 2));

    // Handle Engine Output
    if (finalResult.status === 'success') {
      // It passed all Validations and Duplicate Checks
      // Let's actually grab the lock and bump the sequence
      const actualNextNum = await getNextSequence(currentYear);
      // Reconstruct MRN just in case of race condition overriding our previous guess
      const finalMrn = `MGH${currentYear}${String(actualNextNum).padStart(6, '0')}`;
      
      const { firstName, lastName, dob, gender, phone, email, address, identityType, identityNumber } = patientData;
      
      // Persist to Database
      await dbRun(`
        INSERT INTO patients (
          mrn, first_name, last_name, dob, gender, phone, email, 
          door_no, building_name, street_name, city, state, 
          identity_type, identity_number
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        finalMrn, firstName, lastName, dob, gender, phone, email,
        address.doorNo, address.buildingName, address.streetName, address.city, address.state,
        identityType, identityNumber
      ]);

      // Return exactly what the engine produced, but patching exactly valid MRN
      res.json({
        ...finalResult,
        mrn: finalMrn
      });

    } else if (finalResult.status === 'duplicate') {
      // Respond Duplicate
      res.status(409).json(finalResult);
    } else {
      // Validation Errors
      res.status(400).json(finalResult);
    }
    
  } catch (err) {
    console.error("Backend Error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
