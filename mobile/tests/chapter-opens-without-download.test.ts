import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * A chapter opened directly (a What's New card, a push notification, a
 * vedantayojana.org link, a bookmark) must show its text even when its
 * book was never downloaded: the chapter screen downloads the book itself
 * instead of asking the reader to (owner direction, 22 December 2026).
 * The book screen already did this on a chapter tap.
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const screen = fs.readFileSync(path.join(MOBILE, "app", "(tabs)", "library", "[book]", "[chapter].tsx"), "utf8");

test("the chapter screen downloads a missing book by itself", () => {
  assert.match(screen, /import \{[^}]*\bdownloadBook\b[^}]*\} from "..\/..\/..\/..\/services\/bookOfflineService.ts"/);
  assert.match(screen, /useEffect\(\(\) => \{[\s\S]*?if \(offlineBook\) return;[\s\S]*?downloadBook\(bookSlug\)/);
});

test("while it downloads the reader sees Downloading…, not a Download button", () => {
  assert.match(screen, /t\("bookDownloading"\)/);
  assert.doesNotMatch(screen, /t\("bookDownloadToRead"\)/);
});

test("a failed download offers Try again on the same screen", () => {
  assert.match(screen, /t\("bookDownloadFailed"\)/);
  assert.match(screen, /t\("bookTryAgain"\)/);
  assert.doesNotMatch(screen, /router\.replace\(`\/library\/\$\{bookSlug\}` as never\)/);
});

test("the downloaded book is read again once the download finishes", () => {
  assert.match(screen, /isBookAvailable\(bookSlug\) \? loadOfflineBook\(bookSlug\) : null\), \[bookSlug, downloadVersion\]\)/);
});
