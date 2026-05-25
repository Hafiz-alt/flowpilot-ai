import { existsSync } from "node:fs";
import path from "node:path";

import EmbeddedPostgres from "embedded-postgres";

const dataDirectory = path.resolve(".flowpilot-db");
const requiresInitialisation = !existsSync(path.join(dataDirectory, "PG_VERSION"));
const database = new EmbeddedPostgres({
  databaseDir: dataDirectory,
  user: "postgres",
  password: "postgres",
  port: 5432,
  persistent: true,
  onLog: () => undefined,
});

if (requiresInitialisation) {
  console.log("Initialising local PostgreSQL data directory...");
  await database.initialise();
}

await database.start();

const client = database.getPgClient();
await client.connect();
const existingDatabase = await client.query(
  "SELECT 1 FROM pg_database WHERE datname = $1",
  ["flowpilot"],
);
await client.end();

if (existingDatabase.rowCount === 0) {
  await database.createDatabase("flowpilot");
}

console.log("Local PostgreSQL is ready on localhost:5432.");
console.log("Keep this terminal running while using FlowPilot AI.");

await new Promise(() => undefined);
