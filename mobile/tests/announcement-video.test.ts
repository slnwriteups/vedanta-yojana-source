import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * Announcement videos open in the device's player. The in-app player
 * (expo-video) shipped in iOS 1.3.1 and 1.3.2, and both were killed at
 * launch by iOS's loader before any JavaScript ran: its prebuilt framework
 * did not match the app's ExpoModulesCore / React Native. iOS 1.3.3 went
 * back to 1.3.0's native modules. Adding expo-video back is a native change
 * that needs a new build and a passing scripts/check-ios-links.mjs run.
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function sourceFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? sourceFiles(full) : /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
}

test("expo-video is not a dependency or config plugin of the app", () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(MOBILE, "package.json"), "utf8"));
  assert.equal(pkg.dependencies?.["expo-video"], undefined);
  const app = JSON.parse(fs.readFileSync(path.join(MOBILE, "app.json"), "utf8"));
  const plugins = (app.expo.plugins as unknown[]).map((p) => (Array.isArray(p) ? p[0] : p));
  assert.ok(!plugins.includes("expo-video"));
});

test("no app source imports expo-video", () => {
  const importers = sourceFiles(MOBILE).filter((f) => /(from\s+|require\(\s*|import\(\s*)["']expo-video["']/.test(fs.readFileSync(f, "utf8")));
  assert.deepEqual(importers.map((f) => path.relative(MOBILE, f)), []);
});

test("an announcement video opens in the device's player", () => {
  const media = fs.readFileSync(path.join(MOBILE, "components", "AnnouncementMedia.tsx"), "utf8");
  assert.match(media, /onPress=\{\(\) => void Linking\.openURL\(videoUrl\)\}/);
});
