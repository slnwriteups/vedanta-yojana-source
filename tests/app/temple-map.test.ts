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

test("the map is fully translated into every reader language", () => {
  const source = fs.readFileSync(path.join(ROOT, "public/temple-map/langs.js"), "utf8");
  const langs = JSON.parse(source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1));
  assert.deepEqual(Object.keys(langs), ["ta", "kn", "hi", "te"]);
  const keys = Object.keys(langs.ta.s);
  for (const [code, lang] of Object.entries<{ s: Record<string, string>; n: Record<string, string[]> }>(langs)) {
    assert.deepEqual(Object.keys(lang.s), keys, code);
    assert.ok(keys.every((key) => lang.s[key].trim()), code);
    for (const fields of rows) {
      const id = fields[0].split("`").at(-1)!;
      assert.ok(lang.n[id]?.length === 3 && lang.n[id].every(Boolean), `${code}: ${id}`);
    }
  }
});

test("the full-screen controls are worded in every reader language", () => {
  const source = fs.readFileSync(path.join(ROOT, "public/temple-map/langs.js"), "utf8");
  const langs = JSON.parse(source.slice(source.indexOf("{"), source.lastIndexOf("}") + 1));
  const page = fs.readFileSync(path.join(ROOT, "public/temple-map/index.html"), "utf8").replaceAll("&amp;", "&");
  for (const key of ["Search & filters", "Full screen", "Exit full screen"]) {
    assert.ok(page.includes(key), key);
    for (const code of ["ta", "kn", "hi", "te"]) assert.ok(langs[code].s[key], `${code}: ${key}`);
  }
});

test("all five Dwarakas have their own position on the map", () => {
  const dwaraka = rows.find((fields) => fields[0] === "dwaraka")!;
  const others = dwaraka[15].split(";").map((shrine) => shrine.split(">"));
  assert.equal(others.length, 4);
  assert.ok([dwaraka.slice(4, 6), ...others.map((s) => s.slice(2, 4))].every(([lat, lon]) => Number(lat) > 20 && Number(lon) > 60));
});
