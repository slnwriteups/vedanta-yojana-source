import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * expo-video needs the ExpoVideo native module, which installs from
 * before it was added lack -- and over-the-air updates still reach them.
 * Importing it there crashes the app, so it may be loaded only behind the
 * native-module check in AnnouncementMedia.tsx.
 *
 * iOS 1.3.1 (the first build with the module) crashed at launch on an
 * iPhone 17 while 1.3.0 ran the same JavaScript, and the only startup path
 * that differed was AnnouncementMedia probing ExpoVideo and loading
 * expo-video at module load (Home imports it). So nothing about the video
 * may run at startup: the module is probed and expo-video loaded only when
 * the reader taps Play.
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? sourceFiles(full) : /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
}

const media = () => fs.readFileSync(path.join(MOBILE, "components", "AnnouncementMedia.tsx"), "utf8");

/** AnnouncementMedia.tsx with every function body removed: what runs when the module loads. */
function moduleScope(source: string): string {
  let out = "";
  let depth = 0;
  for (const ch of source) {
    if (ch === "{") depth++;
    if (depth === 0) out += ch;
    if (ch === "}") depth--;
  }
  return out;
}

test("expo-video is imported only by AnnouncementVideo.tsx", () => {
  const importers = sourceFiles(MOBILE)
    .filter((f) => /from\s+["']expo-video["']/.test(fs.readFileSync(f, "utf8")))
    .map((f) => path.relative(MOBILE, f));
  assert.deepEqual(importers, [path.join("components", "AnnouncementVideo.tsx")]);
});

test("AnnouncementVideo.tsx is loaded only when the build has the ExpoVideo module", () => {
  assert.doesNotMatch(media(), /^import[^;]*["']\.\/AnnouncementVideo["']/m);
  assert.match(media(), /requireOptionalNativeModule\("ExpoVideo"\) !== null \? require\("\.\/AnnouncementVideo"\)/);
});

test("nothing about the video runs at app startup: no ExpoVideo probe or expo-video load at module scope", () => {
  const scope = moduleScope(media());
  assert.doesNotMatch(scope, /requireOptionalNativeModule\s*\(/);
  assert.doesNotMatch(scope, /require\(\s*["']\.\/AnnouncementVideo["']\s*\)/);
});

test("the inline player is loaded from the Play button's press handler", () => {
  assert.match(media(), /function loadInlineVideo\(\)[\s\S]*require\("\.\/AnnouncementVideo"\)/);
  assert.match(media(), /onPress=\{playVideo\}/);
});
