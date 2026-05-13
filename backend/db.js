const mysql = require('mysql2');

const dbConfig = {
  host: 'db',
  user: 'root',
  password: 'root',
  database: 'testdb',
};

let db;

function connectDB(onReady) {
  db = mysql.createConnection(dbConfig);
  db.connect((err) => {
    if (err) {
      console.error('DB connection failed:', err.message);
      process.exit(1);
    }
    console.log('Connected to MySQL');
    onReady(db);
  });
}

function getDB() {
  return db;
}

module.exports = { connectDB, getDB };
