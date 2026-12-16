import test from "node:test";
import assert from "node:assert/strict";
import { formatPlaybackTime } from "../services/playbackTime.ts";

test("formatPlaybackTime: m:ss, h:mm:ss past an hour, never negative or NaN", () => {
  assert.equal(formatPlaybackTime(0), "0:00");
  assert.equal(formatPlaybackTime(7.9), "0:07");
  assert.equal(formatPlaybackTime(65), "1:05");
  assert.equal(formatPlaybackTime(1649), "27:29");
  assert.equal(formatPlaybackTime(3725), "1:02:05");
  assert.equal(formatPlaybackTime(-3), "0:00");
  assert.equal(formatPlaybackTime(Number.NaN), "0:00");
});
