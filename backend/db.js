const mysql = require('mysql2');
require('dotenv').config();

// Create a connection pool
// Pool is better than single connection because
// it handles multiple requests at the same time
const pool = mysql.createPool({
  host:     process.env.DB_HOST,
  user:     process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit:    10
});

// Convert pool to use promises so we can use async/await
const db = pool.promise();

module.exports = db;
