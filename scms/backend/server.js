const http = require('http');
const app = require('./src/app');
const { initSocket } = require('./src/socket');
const { sequelize } = require('./src/models');
require('dotenv').config();

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

initSocket(server);

sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database synced');
    server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('DB sync failed:', err.message);
    process.exit(1);
  });
