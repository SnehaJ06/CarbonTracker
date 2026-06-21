require("dotenv").config();
const mysql = require("mysql2/promise");

async function init() {
  const dbName = process.env.DB_NAME || "carbon_tracker";

  // Connect without selecting a database first so we can create it.
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "ryan26",
    port: process.env.DB_PORT || 3306,
  });

  await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
  await connection.query(`USE \`${dbName}\``);

  await connection.query(`
    CREATE TABLE IF NOT EXISTS footprints (
      id INT AUTO_INCREMENT PRIMARY KEY,
      transport_mode VARCHAR(50),
      km_per_week FLOAT,
      electricity_kwh FLOAT,
      diet VARCHAR(50),
      transport_kg FLOAT,
      electricity_kg FLOAT,
      diet_kg FLOAT,
      total_kg FLOAT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log(`✓ Database "${dbName}" and table "footprints" are ready.`);
  await connection.end();
}

init().catch((err) => {
  console.error("Database setup failed:", err.message);
  process.exit(1);
});
