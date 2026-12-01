import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

/**
 * public/sw.js must not break video and audio. Browsers fetch media with
 * Range requests, the server answers 206 Partial Content, and the Cache
 * API refuses to store a 206 -- which used to turn every video request
 * into the worker's 503 "offline" page.
 */

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const SOURCE = fs.readFileSync(path.join(ROOT, "public", "sw.js"), "utf8");
const ORIGIN = "https://vedantayojana.org";

function loadWorker(cachePut: () => Promise<void>) {
  const listeners: Record<string, (event: unknown) => void> = {};
  const cache = { put: cachePut, match: async () => undefined, keys: async () => [] };
  const self = {
    registration: { scope: `${ORIGIN}/` },
    location: { origin: ORIGIN },
    addEventListener: (type: string, fn: (event: unknown) => void) => (listeners[type] = fn),
    skipWaiting: () => {},
    clients: { claim: async () => {} },
  };
  const fetch = async (request: Request) => {
    const response = new Response("x", { status: request.headers.has("range") ? 206 : 200 });
    // A same-origin browser response is "basic"; Node's are "default".
    Object.defineProperty(response, "type", { value: "basic" });
    return response;
  };
  vm.runInNewContext(SOURCE, {
    self, fetch, Request, Response, URL, AbortController, setTimeout, clearTimeout,
    caches: { open: async () => cache, keys: async () => [], delete: async () => true },
  });
  return (request: Request) => {
    let responded: Promise<Response> | undefined;
    listeners.fetch({ request, respondWith: (p: Promise<Response>) => (responded = p) });
    return responded;
  };
}

test("Service worker: leaves Range requests (video, audio) to the browser", () => {
  const dispatch = loadWorker(async () => assert.fail("a partial response must never be cached"));
  const request = new Request(`${ORIGIN}/announcements/tiruvelukkai-video.mp4`, { headers: { Range: "bytes=0-" } });
  assert.equal(dispatch(request), undefined);
});

test("Service worker: a response that can't be kept is still served, not replaced by the offline page", async () => {
  const dispatch = loadWorker(async () => {
    throw new TypeError("Partial response (status code 206) is unsupported");
  });
  const response = await dispatch(new Request(`${ORIGIN}/announcements/tiruvelukkai-poster.jpg`));
  assert.equal(response?.status, 200);
});
