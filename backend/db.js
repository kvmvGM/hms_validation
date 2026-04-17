const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.resolve(__dirname, 'hospital.db');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Create patients table
  db.run(`CREATE TABLE IF NOT EXISTS patients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    mrn TEXT UNIQUE NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    dob TEXT NOT NULL,
    gender TEXT NOT NULL,
    phone TEXT NOT NULL,
    email TEXT,
    door_no TEXT NOT NULL,
    building_name TEXT NOT NULL,
    street_name TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    identity_type TEXT NOT NULL,
    identity_number TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);

  // Create sequence table for MRN generation
  db.run(`CREATE TABLE IF NOT EXISTS mrn_sequence (
    year INTEGER PRIMARY KEY,
    last_value INTEGER NOT NULL
  )`);
});

// Helper for Promisifying SQLite methods
const dbRun = (query, params = []) => new Promise((resolve, reject) => {
  db.run(query, params, function(err) {
    if (err) reject(err);
    else resolve(this);
  });
});

const dbGet = (query, params = []) => new Promise((resolve, reject) => {
  db.get(query, params, (err, row) => {
    if (err) reject(err);
    else resolve(row);
  });
});

const getNextSequence = async (year) => {
  // Use a transaction simulator by running queries sequentially in sqlite. 
  // Node.js sqlite3 driver is single-headed so simple get/update works if managed.
  // For concurrency guarantees in real apps, use BEGIN TRANSACTION.
  await dbRun('BEGIN EXCLUSIVE TRANSACTION');
  try {
    let row = await dbGet('SELECT last_value FROM mrn_sequence WHERE year = ?', [year]);
    let nextValue = 1;
    if (row) {
      nextValue = row.last_value + 1;
      await dbRun('UPDATE mrn_sequence SET last_value = ? WHERE year = ?', [nextValue, year]);
    } else {
      await dbRun('INSERT INTO mrn_sequence (year, last_value) VALUES (?, ?)', [year, nextValue]);
    }
    await dbRun('COMMIT');
    return nextValue;
  } catch(e) {
    await dbRun('ROLLBACK');
    throw e;
  }
};

module.exports = {
  db,
  dbRun,
  dbGet,
  getNextSequence
};
