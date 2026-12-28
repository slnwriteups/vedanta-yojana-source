import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const rows = fs
  .readFileSync(path.join(ROOT, "public/temple-map/temples.js"), "utf8")
  .split("\n")
  .map((line) => line.split("|"))
  .filter((fields) => fields.length === 19 && !fields[0].startsWith("//"));

test("the temple map covers all 108 Divya Desams", () => {
  assert.equal(new Set(rows.map((fields) => fields[10])).size, 108);
});

test("every temple on the map has a page and a picture on this site", () => {
  for (const fields of rows) {
    assert.ok(fs.existsSync(path.join(ROOT, `content/divya-desams/${fields[11]}.json`)), `no page: ${fields[11]}`);
    assert.ok(fields[13] && fs.existsSync(path.join(ROOT, "public", fields[13])), `no picture: ${fields[0]}`);
  }
});

test("the map's address is not one that Android hands to the app", () => {
  const app = JSON.parse(fs.readFileSync(path.join(ROOT, "mobile/app.json"), "utf8"));
  const prefixes: string[] = app.expo.android.intentFilters.flatMap((f: { data: { pathPrefix: string }[] }) =>
    f.data.map((d) => d.pathPrefix)
  );
  assert.ok(prefixes.every((prefix) => !"/temple-map/".startsWith(prefix)));
});
