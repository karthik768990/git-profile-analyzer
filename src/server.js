const app = require('./app');
const config = require('./config');
const { checkConnection } = require('./database/db');

const startServer = async () => {
  // Validate database connection is available
  await checkConnection();

  app.listen(config.port, () => {
    console.log('========================================================');
    console.log(`GitHub Profile Analyzer API listening on port: ${config.port}`);
    console.log(`Swagger Interactive documentation: http://localhost:${config.port}/api-docs`);
    console.log('========================================================');
  });
};

startServer().catch(err => {
  console.error('Fatal initialization error:', err.message);
  process.exit(1);
});
