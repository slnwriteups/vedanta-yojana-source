import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * The "new version available" prompt compares public/app-version.json with
 * the installed APK's versionCode. That number must come from the APK, not
 * from JavaScript: an OTA update replaces the bundle, and with it
 * `Constants.expoConfig` (the update manifest's `extra.expoClient`, i.e.
 * mobile/app.json at publish time). An older APK running an update
 * published after a versionCode bump would think it is already current.
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const service = fs.readFileSync(path.join(MOBILE, "services", "updateCheckService.ts"), "utf8");
const code = service.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");

test("the update check reads the installed versionCode from expo-application's native module", () => {
  assert.match(code, /requireOptionalNativeModule<[^>]*>\("ExpoApplication"\)/);
  assert.match(code, /\.nativeBuildVersion\b/);
  assert.match(code, /const currentVersionCode = installedVersionCode\(\);/);
});

test("the update check never takes the installed versionCode from JavaScript", () => {
  assert.doesNotMatch(code, /expo-constants|expoConfig|manifest2?\b\s*\?\./);
  assert.doesNotMatch(code, /versionCode\s*=\s*\d+|BUILD_VERSION_CODE/);
});

test("expo-application stays installed so autolinking keeps its native module in every build", () => {
  // Not a direct dependency: expo-notifications brings it in. It has been in
  // every APK since v18 (the first on runtime 1.3.0) and in every iOS build.
  // Dropping it would silently turn the prompt off; adding a different
  // version is a native change that needs a new build and check-ios-links.
  const lock = JSON.parse(fs.readFileSync(path.join(MOBILE, "package-lock.json"), "utf8"));
  const entry = lock.packages["node_modules/expo-application"];
  assert.ok(entry, "node_modules/expo-application must be in mobile/package-lock.json");
  assert.notEqual(entry.dev, true);
  assert.equal(entry.version, "58.1.2");
});
