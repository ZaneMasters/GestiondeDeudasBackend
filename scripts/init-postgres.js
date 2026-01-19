import { pool } from "../src/config/database.js";

async function main() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id UUID PRIMARY KEY,
      email VARCHAR(255) UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS debts (
      id UUID PRIMARY KEY,
      user_id UUID REFERENCES users(id),
      amount NUMERIC(10,2) CHECK (amount > 0),
      description TEXT,
      paid BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  console.log("✅ PostgreSQL inicializado");
}

main()
  .then(async () => {
    await pool.end();   // 🔥 ESTO ES CLAVE
    process.exit(0);
  })
  .catch(async err => {
    console.error("❌ Error PostgreSQL:", err);
    await pool.end();
    process.exit(1);
  });
