require('dotenv').config();
const { sequelize } = require('../src/models');

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected');

    // WARNING: force: true will DROP tables and re-create them
    await sequelize.sync({ force: true });
    console.log('All tables dropped and re-created (force: true)');

    process.exit(0);
  } catch (err) {
    console.error('Failed to sync database:', err);
    process.exit(1);
  }
})();
