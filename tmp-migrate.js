const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

const dbPassword = "Nithin2004codes";
const projectRef = "raewimyhffilyahwdodm";
const connectionString = `postgresql://postgres:${encodeURIComponent(dbPassword)}@db.${projectRef}.supabase.co:5432/postgres`;

console.log("Connecting to Supabase Postgres database...");

const client = new Client({
  connectionString,
  ssl: {
    rejectUnauthorized: false
  }
});

async function run() {
  try {
    await client.connect();
    console.log("Connected successfully!");

    const migrationFiles = [
      "db/migrations/001_initial_schema.sql",
      "db/migrations/002_indexes_and_functions.sql",
      "db/migrations/003_rls_and_realtime.sql",
      "db/migrations/004_community_profile_and_encyclopedia.sql",
      "db/seed/categories.sql",
      "db/seed/coffee_shops.sql"
    ];

    for (const file of migrationFiles) {
      console.log(`Running migration/seed: ${file}...`);
      const filePath = path.resolve(__dirname, file);
      const sql = fs.readFileSync(filePath, "utf8");
      
      // Execute the sql
      await client.query(sql);
      console.log(`Finished ${file}`);
    }

    console.log("All migrations and seeds applied successfully!");
  } catch (err) {
    console.error("Migration failed:", err);
  } finally {
    await client.end();
  }
}

run();
