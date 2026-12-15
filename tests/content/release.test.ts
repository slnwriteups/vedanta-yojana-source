import test from "node:test";
import assert from "node:assert/strict";
import { isReleased, msUntilNextRelease, releasedOnly } from "../../content-lib/release.ts";
import { ChapterSchema } from "../../content-lib/schemas/index.ts";
import { MobileChapterSummarySchema } from "../../content-lib/mobile-content.ts";
import { toMobileChapterSummary } from "../../content-lib/mobile-content-transform.ts";
import { makeChapterInput } from "./fixtures/index.ts";

const AT = "2026-12-16T06:30:00+05:30"; // 2026-12-16T01:00:00Z
const AT_MS = Date.parse("2026-12-16T01:00:00Z");

test("a chapter without publishAt is always released", () => {
  assert.equal(isReleased(undefined, 0), true);
  assert.equal(isReleased(null, 0), true);
});

test("a timed chapter opens exactly at publishAt, in any time zone", () => {
  assert.equal(isReleased(AT, AT_MS - 1), false);
  assert.equal(isReleased(AT, AT_MS), true);
  assert.equal(isReleased(AT, AT_MS + 60_000), true);
});

test("an unparseable publishAt stays hidden", () => {
  assert.equal(isReleased("not a date", Date.now()), false);
});

test("releasedOnly keeps order and drops pending chapters", () => {
  const items = [{ slug: "a" }, { slug: "b", publishAt: AT }, { slug: "c", publishAt: "2026-12-15T06:30:00+05:30" }];
  assert.deepEqual(releasedOnly(items, AT_MS - 1).map((i) => i.slug), ["a", "c"]);
  assert.deepEqual(releasedOnly(items, AT_MS).map((i) => i.slug), ["a", "b", "c"]);
});

test("msUntilNextRelease finds the soonest pending release", () => {
  const items = [{ publishAt: AT }, { publishAt: "2026-12-17T06:30:00+05:30" }, {}];
  assert.equal(msUntilNextRelease(items, AT_MS - 5000), 5000);
  assert.equal(msUntilNextRelease(items, Date.parse("2026-12-18T00:00:00Z")), null);
});

test("ChapterSchema accepts publishAt with an offset and rejects one without", () => {
  assert.equal(ChapterSchema.safeParse(makeChapterInput({ publishAt: AT })).success, true);
  assert.equal(ChapterSchema.safeParse(makeChapterInput({ publishAt: "2026-12-16T06:30:00" })).success, false);
  assert.equal(ChapterSchema.safeParse(makeChapterInput({ publishAt: "16 Dec" })).success, false);
});

test("the app's catalog summary carries publishAt, so the app can hide the chapter", () => {
  const chapter = ChapterSchema.parse(makeChapterInput({ publishAt: AT }));
  const summary = MobileChapterSummarySchema.parse(toMobileChapterSummary(chapter));
  assert.equal(summary.publishAt, AT);
  const untimed = toMobileChapterSummary(ChapterSchema.parse(makeChapterInput()));
  assert.equal("publishAt" in untimed, false);
});

test("What's New: a timed announcement stays out of both lists until its publishAt", async () => {
  const fs = await import("node:fs");
  const { loadAnnouncements } = await import("../../content-lib/announcements-loader.ts");
  const timed = loadAnnouncements().filter((a) => a.publishAt);
  for (const a of timed) {
    const at = Date.parse(a.publishAt!);
    assert.ok(!releasedOnly([a], at - 1).length, a.id);
    assert.ok(releasedOnly([a], at).length, a.id);
  }
  for (const file of ["components/whats-new/WhatsNewList.tsx", "mobile/components/WhatsNewList.tsx"]) {
    const src = fs.readFileSync(new URL(`../../${file}`, import.meta.url), "utf8");
    assert.match(src, /releasedOnly\(allAnnouncements, now\)/, file);
  }
});

test("every Mārgazhi Thingalil Tiruppāvai post has a What's New entry timed to open with it", async () => {
  const { loadAnnouncements } = await import("../../content-lib/announcements-loader.ts");
  const { loadChapters } = await import("../../content-lib/loader/index.ts");
  const announcements = loadAnnouncements();
  for (const chapter of loadChapters("margazhi-thingalil-tiruppavai")) {
    const href = `/library/margazhi-thingalil-tiruppavai/${chapter.slug}`;
    const entry = announcements.find((a) => a.link?.href === href);
    assert.ok(entry, `no announcement links to ${href}`);
    assert.equal(entry.publishAt, chapter.publishAt, chapter.slug);
    assert.equal(entry.date, chapter.publishAt!.slice(0, 10), chapter.slug);
    // Every language is announced in the reader's app language, in the list and the push.
    // The push service (cloudflare/announcement-push/core.js) cuts titles past 120 and
    // bodies past 220 characters, so each language must fit whole.
    const versions = [{ lang: "en", title: entry.title, body: entry.body }, ...(["ta", "kn", "hi", "te"] as const).map((lang) => ({ lang, title: entry.translations?.[lang]?.title, body: entry.translations?.[lang]?.body }))];
    for (const v of versions) {
      assert.ok(v.title && v.body, `${chapter.slug} ${v.lang}: title and body needed`);
      assert.ok(v.title.length <= 120, `${chapter.slug} ${v.lang}: title too long for the push`);
      assert.ok(v.body.replace(/\s+/g, " ").trim().length <= 220, `${chapter.slug} ${v.lang}: body too long for the push`);
    }
  }
});
