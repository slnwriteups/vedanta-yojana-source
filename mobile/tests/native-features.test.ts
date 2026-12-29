import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BACKGROUND_AUDIO_BUILD, buildHasBackgroundAudio } from "../services/nativeFeaturePolicy.ts";
import { MAP_BACK_SCRIPT, classifyMapLink, mapInsetsScript, readMapMessage, templeMapUrl } from "../services/templeMap.ts";

/**
 * This JavaScript reaches older builds by OTA. A build without
 * react-native-webview throws the moment that package is imported, so only
 * one file may import it, and only behind hasWebView().
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string) => fs.readFileSync(path.join(MOBILE, file), "utf8");

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name === "tests" || e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? sourceFiles(full) : /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
}

test("only TempleMapView imports react-native-webview, and it is only required lazily behind hasWebView()", () => {
  const files = sourceFiles(MOBILE);
  const using = (pattern: RegExp) => files.filter((f) => pattern.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(MOBILE, f));
  assert.deepEqual(using(/(from\s+|require\(\s*)["']react-native-webview["']/), ["components/TempleMapView.tsx"]);
  assert.deepEqual(using(/^import (?!type).*TempleMapView/m), []);
  assert.match(read("app/(tabs)/divya-desams/map.tsx"), /inApp \? \(require\("\.\.\/\.\.\/\.\.\/components\/TempleMapView"\)/);
  assert.match(read("app/(tabs)/divya-desams/index.tsx"), /hasWebView\(\) \? router\.push\("\/divya-desams\/map" as never\) : void Linking\.openURL\(templeMapUrl\(language\)\)/);
});

test("react-native-webview is pinned to the version this Expo SDK lists", () => {
  const pkg = JSON.parse(read("package.json"));
  const sdk = JSON.parse(read("node_modules/expo/bundledNativeModules.json"));
  assert.equal(pkg.dependencies["react-native-webview"], sdk["react-native-webview"]);
});

test("background audio starts with the builds that declare it", () => {
  assert.equal(buildHasBackgroundAudio("ios", "33"), false);
  assert.equal(buildHasBackgroundAudio("ios", "34"), true);
  assert.equal(buildHasBackgroundAudio("android", "20"), false);
  assert.equal(buildHasBackgroundAudio("android", "21"), true);
  assert.equal(buildHasBackgroundAudio("ios", undefined), false);
  assert.equal(buildHasBackgroundAudio("web", "99"), false);
  const { expo } = JSON.parse(read("app.json"));
  assert.ok(expo.android.versionCode >= BACKGROUND_AUDIO_BUILD.android);
  // EAS raises ios.buildNumber by one for the build it makes (eas.json autoIncrement).
  assert.ok(Number(expo.ios.buildNumber) + 1 >= BACKGROUND_AUDIO_BUILD.ios);
});

test("links inside the map go to the right place", () => {
  assert.equal(templeMapUrl("ta"), "https://vedantayojana.org/temple-map/?lang=ta");
  assert.equal(templeMapUrl(null), "https://vedantayojana.org/temple-map/?lang=en");
  assert.deepEqual(classifyMapLink("https://vedantayojana.org/temple-map/?lang=ta#srirangam"), { kind: "map" });
  assert.deepEqual(classifyMapLink("https://vedantayojana.org/divya-desams/sri-rangam/"), { kind: "temple", slug: "sri-rangam" });
  assert.deepEqual(classifyMapLink("https://maps.app.goo.gl/rz8jztJi9YXfxL1S8"), { kind: "external" });
  assert.deepEqual(classifyMapLink("https://vedantayojana.org/"), { kind: "external" });
  assert.deepEqual(classifyMapLink("https://vedantayojana.org.example.com/temple-map/"), { kind: "external" });
  assert.deepEqual(classifyMapLink("tel:+914312432246"), { kind: "external" });
  for (const bad of ["javascript:alert(1)", "http://example.com/", "file:///etc/hosts", "intent://x"]) {
    assert.deepEqual(classifyMapLink(bad), { kind: "blocked" });
  }
});

test("every temple the map links to is a screen in the app", () => {
  const rows = fs.readFileSync(path.join(MOBILE, "../public/temple-map/temples.js"), "utf8").split("\n").map((l) => l.split("|")).filter((f) => f.length === 19 && !f[0].startsWith("//"));
  const manifest = read("content-lib/manifest.generated.ts");
  assert.equal(rows.length, 109);
  for (const row of rows) {
    assert.equal(classifyMapLink(`https://vedantayojana.org/divya-desams/${row[11]}/`).kind, "temple");
    assert.ok(manifest.includes(`"slug":"${row[11]}"`), row[11]);
  }
});

test("the app believes only the map page about full screen", () => {
  const page = "https://vedantayojana.org/temple-map/?lang=ta";
  assert.deepEqual(readMapMessage(page, '{"type":"temple-map","full":true}'), { full: true });
  assert.deepEqual(readMapMessage(page, '{"type":"temple-map","full":false}'), { full: false });
  for (const bad of ["", "null", "[]", '{"full":true}', '{"type":"temple-map","full":"yes"}']) assert.equal(readMapMessage(page, bad), null);
  assert.equal(readMapMessage("https://example.com/temple-map/", '{"type":"temple-map","full":true}'), null);
});

test("the names the app and the map page share stay the same on both sides", () => {
  const script = fs.readFileSync(path.join(MOBILE, "../public/temple-map/app.js"), "utf8");
  const styles = fs.readFileSync(path.join(MOBILE, "../public/temple-map/style.css"), "utf8");
  assert.match(script, /postMessage\(JSON\.stringify\(\{type:'temple-map',full\}\)\)/);
  assert.match(script, /window\.DD_MAP=\{back\}/);
  assert.match(MAP_BACK_SCRIPT, /window\.DD_MAP\.back\(\)/);
  const edges = mapInsetsScript({ top: 59, right: 0, bottom: 33.6, left: -1 });
  assert.match(edges, /'--app-top','59px'/);
  assert.match(edges, /'--app-bottom','34px'/);
  assert.match(edges, /'--app-left','0px'/);
  for (const side of ["top", "right", "bottom", "left"]) assert.ok(styles.includes(`var(--app-${side},0px)`), side);
});

test("full screen hides the app's own bars and handles Android's Back button", () => {
  assert.match(read("app/(tabs)/_layout.tsx"), /mapFullScreen \? \{ display: "none" as const \} : null/);
  assert.match(read("app/(tabs)/divya-desams/map.tsx"), /headerShown: !full/);
  assert.match(read("components/TempleMapView.tsx"), /addEventListener\("hardwareBackPress"/);
});
