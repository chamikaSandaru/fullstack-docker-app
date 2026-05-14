const mysql = require('mysql2');

const dbConfig = {
  host: 'db',
  user: 'root',
  password: 'root',
  database: 'testdb',
};

let db;

function connectDB(onReady, retries = 5) {
  db = mysql.createConnection(dbConfig);
  db.connect((err) => {
    if (err) {
      if (retries > 0) {
        console.log(`DB connection failed, retrying... (${retries} attempts left)`);
        setTimeout(() => connectDB(onReady, retries - 1), 2000);
      } else {
        console.error('DB connection failed after all retries:', err.message);
        process.exit(1);
      }
      return;
    }
    console.log('Connected to MySQL');
    onReady(db);
  });
}

function getDB() {
  return db;
}

module.exports = { connectDB, getDB };
