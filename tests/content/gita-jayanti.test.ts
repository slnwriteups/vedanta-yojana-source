import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { loadBook, loadChapters } from "../../content-lib/loader/index.ts";
import { findAdjacentChapters } from "../../content-lib/chapter-navigation.ts";
import { estimateReadingMinutes } from "../../content-lib/text-format.ts";

const slug = "srimad-bhagavad-gita";
const slugs = ["gita-jayanti", "gita-jayanti-2", "gita-jayanti-3", "gita-jayanti-4"];

test("Gītā Jayantī appears as four separately navigable short posts", () => {
  const book = loadBook(slug);
  const chapters = loadChapters(slug);
  assert.deepEqual(book?.chapterOrder, slugs);
  assert.deepEqual(chapters.map((chapter) => chapter.slug), slugs);
  chapters.forEach((chapter, index) => {
    assert.equal(chapter.status, "published");
    assert.ok(chapter.title.endsWith(`(${index + 1}/4)`));
    assert.ok(estimateReadingMinutes(chapter.body) >= 10);
    assert.ok(estimateReadingMinutes(chapter.body) <= 12);
    const adjacent = findAdjacentChapters(chapters, chapter.slug);
    assert.equal(adjacent.previous?.slug ?? null, slugs[index - 1] ?? null);
    assert.equal(adjacent.next?.slug ?? null, slugs[index + 1] ?? null);
  });
});

// Digests of the complete approved article, before the structural split,
// with the temporary inline reading markers removed. Joining the four
// bodies must preserve every character of that article in each language.
const originalBodyHashes = {
  en: "6bc076e1b2e7bbc096f599bd6490952f3aa8a6e68bf9c7397a29e6f248deece0",
  hi: "ea09283ac1b8682ef43d64d14b9101c09d30036ccfc8c2380dbe29fe57f4911c",
  ta: "69e481a1fb9dfc38a5b086682e71f8cc9821ced72f9b20bcdd7be9fa51514e80",
  kn: "6f5cea3f09732598de1e380c8f64891ac49bc28f72ea7a8cde5cab43f3ef4330",
  te: "cacecb372a2f9fad4146252166961237736625cec7dd1af2253b3e419a952089",
} as const;

test("the four Gītā Jayantī posts preserve the full article in all five languages", () => {
  const chapters = loadChapters(slug);
  for (const language of Object.keys(originalBodyHashes) as (keyof typeof originalBodyHashes)[]) {
    const bodies = chapters.map((chapter, index) => {
      const localized = language === "en" ? chapter : chapter.translations?.[language];
      assert.ok(localized?.body, `${language}: missing body for part ${index + 1}`);
      assert.ok(localized.title?.endsWith(`(${index + 1}/4)`));
      assert.doesNotMatch(localized.body, /^[1-4] \/ 4$/m);
      return localized.body;
    });
    const hash = createHash("sha256").update(bodies.join("\n\n")).digest("hex");
    assert.equal(hash, originalBodyHashes[language], `${language}: original body changed`);
  }
});
