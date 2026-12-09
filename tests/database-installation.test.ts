import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { getTableColumns, getTableName } from "drizzle-orm";
import { readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, it } from "vitest";
import { installationSql } from "../database/install";
import { users, organizations } from "@/db/schema";
import { storageFixture } from "./storage-fixture";

let db: PGlite;
beforeEach(() => { db = new PGlite(); });
afterEach(async () => { await db.close(); });
async function managedSchemas() {
  await db.exec(`create role anon; create role authenticated; create schema auth;
    create table auth.users(id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    grant usage on schema auth to anon,authenticated; grant execute on function auth.uid() to anon,authenticated;`);
  await storageFixture(db);
}
const seed = () => db.exec(readFileSync(new URL("../database/sample-data.sql", import.meta.url), "utf8"));

it("requires managed Auth and Storage before creating any application schema", async () => {
  await expect(db.exec(installationSql())).rejects.toThrow("Supabase Auth and Storage must be initialized first");
  await db.exec("rollback");
  expect((await db.query("select to_regnamespace('lub') as schema")).rows).toEqual([{ schema: null }]);
});

it("installs the complete contract and keeps active query mappings valid", async () => {
  await managedSchemas(); await db.exec(installationSql());
  const tables = (await db.query<{ rls: boolean }>("select c.relrowsecurity rls from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='lub' and c.relkind='r'")).rows;
  expect(tables).toHaveLength(18); expect(tables.every(table => table.rls)).toBe(true);
  for (const table of [users, organizations]) {
    const actual = (await db.query<{ name: string }>("select column_name name from information_schema.columns where table_schema='lub' and table_name=$1", [getTableName(table)])).rows.map(column => column.name);
    expect(actual).toEqual(expect.arrayContaining(Object.values(getTableColumns(table)).map(column => column.name)));
  }
  await seed();
  await db.exec("insert into auth.users values('00000000-0000-4000-8000-000000000001'); insert into lub.users(id,email,email_verified_at) values('00000000-0000-4000-8000-000000000001','reader@example.invalid',now())");
  const client = drizzle(db);
  expect(await client.select().from(users)).toEqual([{ id: "00000000-0000-4000-8000-000000000001", statusCode: "Active" }]);
  expect((await client.select().from(organizations))[0].slug).toBe("demo-computing-club");
});

it("keeps private account columns unavailable to anonymous callers", async () => {
  await managedSchemas(); await db.exec(installationSql()); await db.exec("set role anon");
  await expect(db.query("select email from lub.users")).rejects.toThrow(/permission denied/);
  await db.exec("reset role");
});

it("preserves existing records when initialization is repeated and seeds idempotently", async () => {
  await managedSchemas(); await db.exec(installationSql()); await seed();
  const before = (await db.query("select * from lub.organizations")).rows;
  await expect(db.exec(installationSql())).rejects.toThrow("already exists");
  await db.exec("rollback");
  expect((await db.query("select * from lub.organizations")).rows).toEqual(before);
  await seed();
  expect((await db.query("select count(*)::int total from lub.organizations")).rows).toEqual([{ total: 1 }]);
  expect((await db.query("select count(*)::int total from lub.committees")).rows).toEqual([{ total: 1 }]);
});

it.each(["account", "organization"])("refuses demo data when the database already contains an %s", async kind => {
  await managedSchemas(); await db.exec(installationSql());
  if (kind === "account") await db.exec("insert into auth.users values('00000000-0000-4000-8000-000000000001'); insert into lub.users(id,email,email_verified_at) values('00000000-0000-4000-8000-000000000001','existing@example.invalid',now())");
  else await db.exec("insert into lub.organizations(type_code,slug,name_ar) values('Club','existing-club','جهة موجودة')");
  await expect(seed()).rejects.toThrow("empty development database");
  await db.exec("rollback");
  expect((await db.query("select count(*)::int total from lub.organizations where slug='demo-computing-club'")).rows).toEqual([{ total: 0 }]);
});

it("rolls back the whole application installation when a later statement fails", async () => {
  await managedSchemas();
  await expect(db.exec(installationSql().replace("COMMIT;", "select missing_installation_step(); COMMIT;"))).rejects.toThrow();
  await db.exec("rollback");
  expect((await db.query("select to_regnamespace('lub') as schema,to_regclass('auth.users') is not null as auth")).rows).toEqual([{ schema: null, auth: true }]);
});
