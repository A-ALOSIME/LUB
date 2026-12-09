import { readFileSync } from "node:fs";
import { contractFiles } from "./contract-files";

export function installationSql() {
  const prelude = `BEGIN;
DO $setup$
BEGIN
 IF to_regnamespace('lub') IS NOT NULL THEN
  RAISE EXCEPTION 'The lub schema already exists. Use a NEW development project.';
 END IF;
 IF to_regclass('auth.users') IS NULL OR to_regclass('storage.objects') IS NULL THEN
  RAISE EXCEPTION 'Supabase Auth and Storage must be initialized first.';
 END IF;
 IF NOT EXISTS(SELECT 1 FROM pg_roles WHERE rolname='lub_runtime') THEN
  CREATE ROLE lub_runtime NOLOGIN;
 END IF;
END
$setup$;`;
  const modules = contractFiles.map(file => readFileSync(new URL(file, import.meta.url), "utf8"));
  return [prelude, ...modules, "GRANT USAGE ON SCHEMA lub TO lub_runtime;\nCOMMIT;\n"].join("\n\n");
}
