const fs = require('fs');
const { ZenEngine } = require('@gorules/zen-engine');
const engine = new ZenEngine();

const rawJson = fs.readFileSync('registration-flow.json');
const decision = engine.createDecision(rawJson);

const patientData = {
  firstName: "John",
  lastName: "Doe",
  dob: "1990-01-01",
  gender: "Male",
  phone: "9876543210",
  email: "john@doe.com",
  address: { doorNo: "1", buildingName: "1", streetName: "1", city: "Alpha", state: "Beta" },
  identityType: "Aadhaar Card",
  identityNumber: "123456789012"
};

const evaluationParams = {
  patient: patientData,
  context: {
    isDuplicate: false,
    existingMrn: null,
    nextMrnNumber: 1
  }
};

decision.evaluate(evaluationParams, { trace: true })
  .then(res => {
    console.log("FINAL RESULT:", JSON.stringify(res.result, null, 2));
    console.log("TRACE:", JSON.stringify(res.trace, null, 2));
  })
  .catch(console.error);
