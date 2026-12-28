import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { translateUi } from "../ui-strings.ts";

/**
 * Builds before iOS 34 and Android 21 declare no background audio, so the
 * in-app player stops when the screen locks. On those builds the player
 * offers the recording in the phone's browser, which can play with the
 * screen off (services/nativeFeaturePolicy.ts).
 */
const source = fs.readFileSync(
  path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "components", "BookAudioPlayer.tsx"),
  "utf8"
);

test("the book player can open the recording in the browser", () => {
  assert.match(source, /Linking\.openURL\(url\)/);
  assert.match(source, /t\("audioScreenOff"\)/);
  assert.match(source, /t\("audioScreenOffHint"\)/);
});

test("the in-app player pauses before the browser opens, so both never play when the reader returns", () => {
  assert.match(source, /player\.pause\(\);\s*void Linking\.openURL\(url\)/);
});

test("the screen-off strings are written in every app language", () => {
  for (const key of ["audioScreenOff", "audioScreenOffHint"] as const) {
    const texts = [null, "ta", "kn", "hi", "te"].map((lang) => translateUi(key, lang as never));
    assert.ok(texts.every(Boolean), key);
    assert.equal(new Set(texts).size, 5, key);
  }
});
