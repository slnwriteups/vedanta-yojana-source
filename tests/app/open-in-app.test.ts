import test from "node:test";
import assert from "node:assert/strict";
import { appChapterUrl, detectPlatform } from "../../lib/open-in-app.ts";

test("detectPlatform recognises phones and leaves desktops alone", () => {
  assert.equal(detectPlatform("Mozilla/5.0 (Linux; Android 14; Pixel 8) Chrome/131 Mobile"), "android");
  assert.equal(detectPlatform("Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X) Instagram 360"), "ios");
  assert.equal(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605", 5), "ios");
  assert.equal(detectPlatform("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605", 0), null);
  assert.equal(detectPlatform("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/131"), null);
});

test("appChapterUrl points the app at the same chapter route", () => {
  assert.equal(
    appChapterUrl("margazhi-thingalil-tiruppavai", "day-8-kizhvanam-vellenru"),
    "vedantayojana://library/margazhi-thingalil-tiruppavai/day-8-kizhvanam-vellenru",
  );
});
