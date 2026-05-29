require('dotenv').config();

module.exports = {
  port: process.env.PORT || 5000,
  db: {
    url: process.env.DATABASE_URL || process.env.MYSQL_URL || '',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT, 10) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'github_profile_analyzer'
  },
  github: {
    token: process.env.GITHUB_TOKEN || '',
    baseUrl: 'https://api.github.com'
  },
  cache: {
    stdTTL: 900, // 15 minutes in seconds
    checkperiod: 120 // check for expired entries every 2 minutes
  }
};
