import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { dbConfig } from './pool.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function initDatabase() {
  const { database, ...serverConfig } = dbConfig;

  const conn = await mysql.createConnection({
    ...serverConfig,
    multipleStatements: true,
  });

  try {
    await conn.query(
      `CREATE DATABASE IF NOT EXISTS \`${database.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    );
    await conn.query(`USE \`${database.replace(/`/g, '')}\`;`);

    const schemaSql = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
    await conn.query(schemaSql);
    console.log(`Database "${database}" initialized successfully.`);
  } finally {
    await conn.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});

