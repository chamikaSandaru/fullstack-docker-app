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
      console.log('Retrying DB connection...');
      setTimeout(() => connectDB(onReady), 2000);
    } else {
      console.log('Connected to MySQL');
      onReady(db);
    }
  });
}

function getDB() {
  return db;
}

module.exports = { connectDB, getDB };
