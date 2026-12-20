const dotenv = require('dotenv');

dotenv.config();

const { assertJwtConfig } = require('./middleware/auth');
const app = require('./app');
const pool = require('./db/pool');

const PORT = Number(process.env.PORT || 4000);

async function start() {
  assertJwtConfig();

  const server = app.listen(PORT, () => {
    console.log(`Sweety API listening on http://localhost:${PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start();
