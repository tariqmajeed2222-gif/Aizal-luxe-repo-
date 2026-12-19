import EmbeddedPostgres from 'embedded-postgres';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const dataDir = path.join(root, 'packages/database/.pgdata');

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  port: 5432,
  user: 'aizal',
  password: 'aizal',
  persistent: true,
  onLog: () => {},
  onError: (e) => console.error('[postgres]', e),
});

async function main() {
  const firstRun = !fs.existsSync(path.join(dataDir, 'PG_VERSION'));
  if (firstRun) {
    console.log('Initialising local PostgreSQL cluster...');
    await pg.initialise();
  }
  await pg.start();
  if (firstRun) {
    await pg.createDatabase('aizal_luxe');
    console.log('Created database aizal_luxe');
  }
  console.log('PostgreSQL ready on postgresql://aizal:aizal@127.0.0.1:5432/aizal_luxe');
  const shutdown = async () => { try { await pg.stop(); } catch {} process.exit(0); };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  setInterval(() => {}, 1 << 30);
}

main().catch(async (err) => {
  console.error(err);
  try { await pg.stop(); } catch {}
  process.exit(1);
});
