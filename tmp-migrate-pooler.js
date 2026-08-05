const { Client } = require("pg");
const fs = require("fs");
const path = require("path");

const dbPassword = "Nithin2004codes";
const projectRef = "raewimyhffilyahwdodm";

const regions = [
  "ap-south-1",
  "ap-southeast-1",
  "us-east-1",
  "us-east-2",
  "us-west-1",
  "us-west-2",
  "eu-west-1",
  "eu-central-1",
  "ap-northeast-1",
  "ap-northeast-2",
  "ca-central-1",
  "sa-east-1"
];

async function tryConnect(region) {
  const host = `aws-0-${region}.pooler.supabase.com`;
  console.log(`Trying to connect to region [${region}] at ${host}...`);
  
  const client = new Client({
    host,
    port: 6543, // Transaction pooler port
    database: "postgres",
    user: `postgres.${projectRef}`,
    password: dbPassword,
    ssl: {
      rejectUnauthorized: false
    },
    connectionTimeoutMillis: 5000 // 5 seconds timeout
  });

  try {
    await client.connect();
    console.log(`Successfully connected to ${host}!`);
    return client;
  } catch (err) {
    console.log(`Failed connection to ${region}: ${err.message}`);
    return null;
  }
}

async function run() {
  let client = null;
  for (const region of regions) {
    client = await tryConnect(region);
    if (client) break;
  }

  if (!client) {
    console.error("Could not connect to any regional pooler. Please check the credentials or network access.");
    process.exit(1);
  }

  try {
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
