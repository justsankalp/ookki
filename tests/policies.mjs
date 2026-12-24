import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import fs from "node:fs";
const db = new PGlite();
const a = "10000000-0000-4000-8000-000000000001",
  b = a.slice(0, -1) + "2";
await db.exec(`create role anon;create role authenticated;create schema auth; grant usage on schema auth to authenticated;
create table auth.users(id uuid primary key); insert into auth.users values('${a}'),('${b}');
create function auth.uid() returns uuid language sql stable as $$select current_setting('atlas.uid')::uuid$$;`);
await db.exec(fs.readFileSync("schema.sql", "utf8"));
await db.exec(
  `set role authenticated;set atlas.uid='${a}';insert into ookki_log(id,payload) values(gen_random_uuid(),'{}');insert into ookki_circle(body) values('example')`,
);
const count = async (table) =>
  (await db.query("select * from " + table)).rows.length;
assert.equal(await count("ookki_log"), 1);
await db.exec(`set atlas.uid='${b}'`);
assert.equal(await count("ookki_log"), 0);
await assert.rejects(
  db.exec(
    `insert into ookki_log(owner_id,id,payload) values('${a}',gen_random_uuid(),'{}')`,
  ),
);
await db.exec("delete from ookki_circle");
assert.equal(await count("ookki_circle"), 1);
await db.exec(`set atlas.uid='${a}';delete from ookki_circle`);
assert.equal(await count("ookki_circle"), 0);
await db.exec("set role anon");
for (const t of ["ookki_circle", "ookki_log"]) await assert.rejects(count(t));
console.log("Private records, sharing, withdrawal and anonymous denial passed");
await db.close();
