import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { db } from "./client.js";

const schemaPath = fileURLToPath(new URL("./schema.sql", import.meta.url));
const sql = await readFile(schemaPath, "utf8");

try {
  await db.query("BEGIN");
  await db.query(sql);
  await db.query(
    "INSERT INTO schema_migrations(version) VALUES ($1) ON CONFLICT DO NOTHING",
    ["002_portal_full"],
  );
  await db.query("COMMIT");
  console.log("Database migration completed");
} catch (error) {
  await db.query("ROLLBACK");
  throw error;
} finally {
  await db.end();
}
