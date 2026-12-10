import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { join } from "node:path";
import {
  announcementMediaUrl,
  formatAnnouncementDate,
  sortAnnouncements,
  announcementLocalDate,
  announcementsForMobile,
  isNewAnnouncement,
  localizeAnnouncement,
  parseAnnouncements,
  preferredAnnouncements,
  type Announcement,
} from "../../content-lib/announcements.ts";
import { loadAnnouncements } from "../../content-lib/announcements-loader.ts";

/**
 * What's New announcements (content-lib/announcements.ts): the real
 * content/announcements.json must always parse -- a bad edit fails here,
 * not on the live site or in the app -- and the shared logic both the
 * website and the app rely on behaves as documented.
 */

const entry = (overrides: Record<string, unknown> = {}) => ({
  id: "2026-10-18-x",
  date: "2026-10-18",
  platforms: ["app", "website"],
  title: "Title",
  body: "Body",
  ...overrides,
});

test("content/announcements.json is valid, newest first, with unique ids", () => {
  const announcements = loadAnnouncements();
  assert.ok(announcements.length > 0);
  const dates = announcements.map((a) => a.date);
  assert.deepEqual(dates, [...dates].sort().reverse());
  assert.equal(new Set(announcements.map((a) => a.id)).size, announcements.length);
});

test("every internal announcement link points at a route the website and the app both have", () => {
  const routes = ["/", "/divya-desams", "/library", "/search", "/settings", "/whats-new"];
  for (const { link } of loadAnnouncements()) {
    if (!link || !link.href.startsWith("/")) continue;
    const path = link.href.replace(/\/$/, "") || "/";
    assert.ok(
      routes.includes(path) || /^\/(divya-desams|library)\/[a-z0-9-]+(\/[a-z0-9-]+)?$/.test(path),
      `unexpected link ${link.href}`
    );
  }
});

test("parseAnnouncements sorts newest first and keeps same-day file order", () => {
  const parsed = parseAnnouncements({
    announcements: [
      entry({ id: "a", date: "2026-01-01" }),
      entry({ id: "b", date: "2026-03-01" }),
      entry({ id: "c", date: "2026-03-01" }),
    ],
  });
  assert.deepEqual(parsed?.map((a) => a.id), ["b", "c", "a"]);
});

test("mobile targeting keeps shared notices and isolates operating systems", () => {
  const parsed = parseAnnouncements({ announcements: [
    entry({ id: "shared" }),
    entry({ id: "android", mobilePlatforms: ["android"] }),
    entry({ id: "ios", mobilePlatforms: ["ios"] }),
    entry({ id: "website", platforms: ["website"] }),
  ] })!;
  assert.deepEqual(announcementsForMobile(parsed, "ios").map(a => a.id), ["shared", "ios"]);
  assert.deepEqual(announcementsForMobile(parsed, "android").map(a => a.id), ["shared", "android"]);
  for (const mobilePlatforms of [[], ["windows"], "android"]) {
    assert.equal(parseAnnouncements({ announcements: [entry({ mobilePlatforms })] }), null);
  }
});

test("published Android install notices are hidden on iOS", () => {
  const all = loadAnnouncements();
  const ids = ["2026-10-26-android-1-1-0", "2026-09-24-telugu-in-the-app"];
  for (const id of ids) {
    assert.ok(announcementsForMobile(all, "android").some(a => a.id === id));
    assert.ok(!announcementsForMobile(all, "ios").some(a => a.id === id));
  }
  assert.ok(announcementsForMobile(all, "ios").some(a => a.id === "2026-10-31-deepavali-observance-dates"));
});

test("parseAnnouncements rejects the whole document on any invalid entry or duplicate id", () => {
  assert.equal(parseAnnouncements(null), null);
  assert.equal(parseAnnouncements({}), null);
  assert.equal(parseAnnouncements({ announcements: [entry({ date: "18 Oct 2026" })] }), null);
  assert.equal(parseAnnouncements({ announcements: [entry({ platforms: [] })] }), null);
  assert.equal(parseAnnouncements({ announcements: [entry({ platforms: ["tv"] })] }), null);
  assert.equal(parseAnnouncements({ announcements: [entry({ title: " " })] }), null);
  assert.equal(parseAnnouncements({ announcements: [entry(), entry()] }), null);
  assert.equal(parseAnnouncements({ announcements: [entry({ translations: { fr: { title: "x" } } })] }), null);
});

test("parseAnnouncements only accepts site paths and https links", () => {
  for (const href of ["javascript:alert(1)", "http://example.com", "data:text/html,x"]) {
    assert.equal(parseAnnouncements({ announcements: [entry({ link: { href, label: "x" } })] }), null, href);
  }
  assert.ok(parseAnnouncements({ announcements: [entry({ link: { href: "/library", label: "Library" } })] }));
  assert.ok(parseAnnouncements({ announcements: [entry({ link: { href: "https://example.com", label: "x" } })] }));
});

test("parseAnnouncements keeps an image and a video on our site or https, and rejects anything else", () => {
  const [withMedia] = parseAnnouncements({
    announcements: [entry({ image: { src: "/announcements/p.jpg", alt: "Poster" }, video: { src: "https://example.com/v.mp4" } })],
  })!;
  assert.deepEqual(withMedia.image, { src: "/announcements/p.jpg", alt: "Poster" });
  assert.deepEqual(withMedia.video, { src: "https://example.com/v.mp4" });
  for (const src of ["javascript:alert(1)", "http://example.com/p.jpg", "data:image/png;base64,x", "//evil.example/p.jpg", ""]) {
    assert.equal(parseAnnouncements({ announcements: [entry({ image: { src, alt: "x" } })] }), null, `image ${src}`);
    assert.equal(parseAnnouncements({ announcements: [entry({ video: { src } })] }), null, `video ${src}`);
  }
  assert.equal(parseAnnouncements({ announcements: [entry({ image: { src: "/p.jpg" } })] }), null, "image needs alt text");
});

test("announcementMediaUrl makes site paths absolute for the app", () => {
  assert.equal(announcementMediaUrl("/announcements/p.jpg"), "https://vedantayojana.org/announcements/p.jpg");
  assert.equal(announcementMediaUrl("https://example.com/v.mp4"), "https://example.com/v.mp4");
});

test("every announcement image and video on our site exists in public/", () => {
  for (const { image, video } of loadAnnouncements()) {
    for (const src of [image?.src, video?.src]) {
      if (src?.startsWith("/")) assert.ok(existsSync(join("public", src)), `missing public${src}`);
    }
  }
});

test("localizeAnnouncement falls back to English field by field", () => {
  const [announcement] = parseAnnouncements({
    announcements: [entry({ link: { href: "/", label: "Open" }, translations: { ta: { title: "தலைப்பு" } } })],
  })!;
  const ta = localizeAnnouncement(announcement, "ta");
  assert.equal(ta.title, "தலைப்பு");
  assert.equal(ta.body, "Body");
  assert.equal(ta.link?.label, "Open");
  assert.equal(localizeAnnouncement(announcement, "hi"), announcement);
  assert.equal(localizeAnnouncement(announcement, null), announcement);
});

test("formatAnnouncementDate", () => {
  assert.equal(formatAnnouncementDate("2026-10-08"), "8 Oct 2026");
  assert.equal(formatAnnouncementDate("2026-01-31"), "31 Jan 2026");
});

test("isNewAnnouncement: recent and unseen only", () => {
  const today = new Date("2026-10-26T12:00:00Z");
  const a = { ...entry(), date: "2026-10-18" } as Announcement;
  assert.equal(isNewAnnouncement(a, null, today), true);
  assert.equal(isNewAnnouncement(a, "2026-10-01", today), true);
  assert.equal(isNewAnnouncement(a, "2026-10-18", today), false);
  assert.equal(isNewAnnouncement({ ...a, date: "2026-08-01" }, null, today), false);
});

test("preferredAnnouncements: live wins, but never an older list than the bundled one", () => {
  const list = (id: string, date: string) => parseAnnouncements({ announcements: [entry({ id, date })] })!;
  const bundled = list("bundled", "2026-10-18");
  assert.equal(preferredAnnouncements(list("live", "2026-10-20"), null, bundled)[0].id, "live");
  assert.equal(preferredAnnouncements(list("live", "2026-10-18"), null, bundled)[0].id, "live");
  assert.equal(preferredAnnouncements(null, list("cached", "2026-09-01"), bundled)[0].id, "bundled");
  assert.equal(preferredAnnouncements(null, null, bundled)[0].id, "bundled");
  assert.deepEqual(preferredAnnouncements(null, null, null), []);
});


test("the newest announcement leads; an active pin comes next, includes its last day and expires afterwards", () => {
  const parsed = parseAnnouncements({ announcements: [
    entry({ id: "newest", date: "2026-11-07" }),
    entry({ id: "newer", date: "2026-11-05" }),
    entry({ id: "festival", date: "2026-10-31", pinnedUntil: "2026-11-09" }),
    entry({ id: "older", date: "2026-10-20" }),
  ] })!;
  assert.equal(parsed[0].id, "newest", "cache order remains chronological");
  assert.equal(parsed[2].pinnedUntil, "2026-11-09");
  // A new announcement always goes to the top; the pin moves down by one, above everything else.
  assert.deepEqual(sortAnnouncements(parsed, "2026-11-09").map(a => a.id), ["newest", "festival", "newer", "older"]);
  assert.deepEqual(sortAnnouncements(parsed, "2026-11-10").map(a => a.id), ["newest", "newer", "festival", "older"]);
  assert.equal(parsed[0].id, "newest", "presentation sorting does not mutate cache order");
  assert.equal(preferredAnnouncements(parsed)[0].id, "newest");
});

test("with no newer announcement the pinned one leads, and several pins keep date order after the newest", () => {
  const parsed = parseAnnouncements({ announcements: [
    entry({ id: "pin-new", date: "2026-12-08", pinnedUntil: "2026-12-31" }),
    entry({ id: "plain", date: "2026-12-05" }),
    entry({ id: "pin-old", date: "2026-12-01", pinnedUntil: "2026-12-31" }),
  ] })!;
  assert.deepEqual(sortAnnouncements(parsed, "2026-12-09").map(a => a.id), ["pin-new", "pin-old", "plain"]);
  const withNew = parseAnnouncements({ announcements: [entry({ id: "today", date: "2026-12-10" }), ...parsed] })!;
  assert.deepEqual(sortAnnouncements(withNew, "2026-12-10").map(a => a.id), ["today", "pin-new", "pin-old", "plain"]);
  assert.deepEqual(sortAnnouncements([], "2026-12-10"), []);
});

test("pin dates reject malformed and nonexistent days", () => {
  for (const pinnedUntil of [true, "forever", "2026-02-30", "2026-13-01", "2026-11-09T00:00:00Z"]) {
    assert.equal(parseAnnouncements({ announcements: [entry({ pinnedUntil })] }), null);
  }
  assert.equal(announcementLocalDate(new Date(2026, 10, 9, 23, 59)), "2026-11-09");
  assert.equal(announcementLocalDate(new Date(2026, 10, 10, 0, 0)), "2026-11-10");
});
