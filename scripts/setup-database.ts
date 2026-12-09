import { existsSync, readFileSync } from "node:fs";
import postgres from "postgres";
import { databaseTLS } from "../src/db/tls";
import { installationSql } from "../database/install";

async function setup() {
  if (process.argv.includes("--print")) {
    process.stdout.write(installationSql());
    return;
  }
  if (existsSync(".env.local")) process.loadEnvFile(".env.local");
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL_REQUIRED");
  const seed = process.argv.includes("--seed");
  const client = postgres(url, { max: 1, prepare: false, connect_timeout: 10, ssl: databaseTLS(url), onnotice: () => {} });
  try {
    await client.unsafe(seed ? readFileSync(new URL("../database/sample-data.sql", import.meta.url), "utf8") : installationSql());
    console.log(seed ? "Synthetic development records prepared." : "Current 18-table database contract installed.");
  } finally {
    await client.end();
  }
}

void setup().catch((error: unknown) => {
  console.error(error instanceof Error && error.message.includes("already exists")
    ? "The lub schema already exists. Setup only accepts a NEW development project."
    : "Database setup failed. Check the development connection and Supabase Auth/Storage setup; no connection details were logged.");
  process.exitCode = 1;
});
