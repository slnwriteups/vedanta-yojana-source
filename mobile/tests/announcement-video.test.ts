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
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? sourceFiles(full) : /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
}

test("expo-video is imported only by AnnouncementVideo.tsx", () => {
  const importers = sourceFiles(MOBILE)
    .filter((f) => /from\s+["']expo-video["']/.test(fs.readFileSync(f, "utf8")))
    .map((f) => path.relative(MOBILE, f));
  assert.deepEqual(importers, [path.join("components", "AnnouncementVideo.tsx")]);
});

test("AnnouncementVideo.tsx is loaded only when the build has the ExpoVideo module", () => {
  const media = fs.readFileSync(path.join(MOBILE, "components", "AnnouncementMedia.tsx"), "utf8");
  assert.doesNotMatch(media, /import[^;]*["']\.\/AnnouncementVideo["']/);
  assert.match(media, /requireOptionalNativeModule\("ExpoVideo"\) !== null \? require\("\.\/AnnouncementVideo"\)/);
});
