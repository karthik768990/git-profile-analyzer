const mysql = require('mysql2/promise');
const config = require('../config');

const fs = require('fs');
const path = require('path');

let pool;
let baseConfig;

if (config.db.url) {
  console.log('Initializing database pool using connection string (URL)...');
  // Auto-enable SSL for cloud databases like Aiven
  const connectionString = config.db.url.includes('ssl-mode=REQUIRED') && !config.db.url.includes('rejectUnauthorized')
    ? `${config.db.url}&ssl={"rejectUnauthorized":false}`
    : config.db.url;
    
  pool = mysql.createPool(connectionString);
} else {
  const isAiven = config.db.host.includes('aivencloud.com');
  
  // Connection configuration without DB specified first (to allow auto-creation)
  baseConfig = {
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    ...(isAiven && { ssl: { rejectUnauthorized: false } })
  };

  // Create pool
  pool = mysql.createPool({
    ...baseConfig,
    database: config.db.database
  });
}

// Helper function for querying
const query = async (sql, params) => {
  const [results] = await pool.execute(sql, params);
  return results;
};

// Auto-initialize Database & Tables if they don't exist
const initializeDatabase = async () => {
  let tempConnection;
  try {
    // 1. Connect without database to ensure database exists (Only if individual host config is being used)
    if (baseConfig) {
      tempConnection = await mysql.createConnection(baseConfig);
      await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${config.db.database}\``);
      await tempConnection.end();
    }

    // 2. Check if tables exist
    const targetDbName = config.db.url ? '' : `FROM \`${config.db.database}\``;
    const [tables] = await pool.query(`SHOW TABLES ${targetDbName}`.trim());
    
    if (tables.length === 0) {
      console.log('Database tables not found. Auto-initializing tables from schema.sql...');
      const schemaPath = path.join(__dirname, '../../schema.sql');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      
      // Clean up file comments and split by semicolon
      const queries = schemaSql
        .replace(/--.*\n/g, '') // remove comments
        .split(';')
        .map(q => q.trim())
        .filter(q => q.length > 0);

      for (const sqlQuery of queries) {
        if (!sqlQuery.toLowerCase().startsWith('create database') && !sqlQuery.toLowerCase().startsWith('use')) {
          await pool.query(sqlQuery);
        }
      }
      console.log('Database tables successfully initialized!');
    }
  } catch (error) {
    console.error('Auto schema initialization failed:', error.message);
  } finally {
    if (tempConnection && tempConnection.connection && tempConnection.connection.stream && !tempConnection.connection.stream.destroyed) {
      try { await tempConnection.end(); } catch (e) {}
    }
  }
};

// Check connection on startup
const checkConnection = async () => {
  try {
    // Ensure DB and schema exists first
    await initializeDatabase();
    
    const connection = await pool.getConnection();
    const destination = config.db.url ? 'Cloud database instance' : `${config.db.host}:${config.db.port}/${config.db.database}`;
    console.log('Database connected successfully to:', destination);
    connection.release();
  } catch (error) {
    console.error('Database connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = {
  pool,
  query,
  checkConnection
};
