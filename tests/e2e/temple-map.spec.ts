import fs from "node:fs";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";

/**
 * The temple map (public/temple-map/), served straight from disk: no build
 * or server needed. Run with `npx playwright test tests/e2e/temple-map.spec.ts`.
 */
const PUBLIC = path.resolve(process.cwd(), "public");
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".woff2": "font/woff2" };

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, contextOptions: { reducedMotion: "reduce" } });

async function open(page: Page, query = "") {
  await page.route("**/*", (route) => {
    const name = new URL(route.request().url()).pathname.replace(/\/$/, "/index.html");
    const file = path.join(PUBLIC, name);
    if (!file.startsWith(PUBLIC) || !fs.existsSync(file)) return route.fulfill({ status: 404 });
    return route.fulfill({ body: fs.readFileSync(file), contentType: TYPES[path.extname(file)] ?? "application/octet-stream" });
  });
  await page.goto(`http://map.test/temple-map/${query}`);
  await expect(page.locator("#pins .pin").first()).toBeAttached();
}

/** The place in the middle of the map, and the zoom. */
const place = (page: Page) =>
  page.evaluate(() => {
    const [x, y, k] = document.querySelector("#base")!.getAttribute("transform")!.match(/-?\d[\d.]*(e-?\d+)?/g)!.map(Number);
    const map = document.querySelector("#map")!;
    return [(map.clientWidth / 2 - x) / k, (map.clientHeight / 2 - y) / k, k].map((n) => Number(n.toFixed(1)));
  });

/** Taps a spot with no temple on it or near it. */
async function tapEmptyMap(page: Page) {
  const [x, y] = await page.evaluate(() => {
    const map = document.querySelector("#map")!.getBoundingClientRect();
    for (let y = map.bottom - 30; y > map.top + 20; y -= 9)
      for (let x = map.left + 20; x < map.right - 20; x += 9) {
        const around = [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].map(([a, b]) => document.elementFromPoint(x + a, y + b));
        if (around.every((e) => e?.closest("#svg") && !e.closest(".pin"))) return [x, y];
      }
    throw new Error("no empty spot");
  });
  await page.touchscreen.tap(x, y);
}

test("the two abodes beyond this world show only over the full overview", async ({ page }) => {
  await open(page);
  const sky = page.locator("#sky");
  await expect(sky).toBeVisible();
  await page.click("#zin");
  await expect(sky).toBeHidden();
  await page.click("#zout");
  await expect(sky).toBeVisible();
  await page.click("#state button:nth-child(2)");
  await expect(sky).toBeHidden();
  await page.click("#chips button");
  await expect(sky).toBeHidden();
  await page.click("#zall");
  await expect(sky).toBeVisible();
  await page.selectOption("#area", { index: 2 });
  await expect(sky).toBeHidden();
  await page.click("#zall");
  await expect(sky).toBeVisible();
});

test("full screen opens from an empty tap and keeps the reader's place", async ({ page }) => {
  await open(page);
  await page.click("#state button:nth-child(2)");
  const before = await place(page);
  await tapEmptyMap(page);
  await expect(page.locator("#app")).toHaveClass(/full/);
  await expect(page.locator("header")).toBeHidden();
  await expect(page.locator("#panel")).toBeHidden();
  await expect.poll(() => place(page)).toEqual(before);
  await tapEmptyMap(page);
  await expect(page.locator("#app")).toHaveClass(/full/);
  await page.click("#tbro");
  await expect(page.locator("#q")).toBeVisible();
  await page.click("#fs");
  await expect(page.locator("#app")).not.toHaveClass(/full/);
  await expect.poll(() => place(page)).toEqual(before);
  await expect(page.locator("#state [aria-pressed=true]")).toContainText("Tamil Nadu");
});

test("Back closes an open panel first, then leaves full screen, and the app is told", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { sent: string[]; ReactNativeWebView: { postMessage(m: string): void } };
    w.sent = [];
    w.ReactNativeWebView = { postMessage: (m) => void w.sent.push(m) };
  });
  await open(page);
  const back = () => page.evaluate(() => (window as unknown as { DD_MAP: { back(): boolean } }).DD_MAP.back());
  const last = () => page.evaluate(() => JSON.parse((window as unknown as { sent: string[] }).sent.at(-1)!).full);
  await page.click("#fs");
  expect(await last()).toBe(true);
  await page.click("#tbro");
  await page.click("#list .r[data-id]");
  await expect(page.locator("#detail h2")).toBeVisible();
  expect(await back()).toBe(true);
  await expect(page.locator("#panel")).toBeHidden();
  await expect(page.locator("#app")).toHaveClass(/full/);
  expect(await back()).toBe(true);
  await expect(page.locator("#app")).not.toHaveClass(/full/);
  await expect(page.locator("#detail h2")).toBeVisible();
  expect(await last()).toBe(false);
  expect(await back()).toBe(false);
});

for (const language of ["en", "ta", "kn", "hi", "te"]) {
  test(`full-screen controls fit a 320px phone: ${language}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await open(page, `?lang=${language}`);
    await page.click("#fs");
    const boxes = await page.locator("#fs, #zin, #zout, #zall, #tbro, #sky button").evaluateAll((all) => all.map((e) => e.getBoundingClientRect().toJSON()));
    expect(boxes).toHaveLength(7);
    boxes.forEach((a, i) => {
      expect(a.left).toBeGreaterThanOrEqual(0);
      expect(a.right).toBeLessThanOrEqual(320);
      expect(a.height).toBeGreaterThanOrEqual(44);
      for (const b of boxes.slice(0, i))
        expect(a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).toBe(false);
    });
  });
}
