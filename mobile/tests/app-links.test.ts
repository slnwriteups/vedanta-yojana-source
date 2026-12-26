import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { APP_LINK_PREFIXES, appPathFromUrl, createAppLinkHolder, fallbackPathFor, isAtPath } from "../services/appLinks.ts";

const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROOT = path.resolve(MOBILE, "..");
const appJson = JSON.parse(fs.readFileSync(path.join(MOBILE, "app.json"), "utf8")).expo;
const aasa = JSON.parse(fs.readFileSync(path.join(ROOT, "public/.well-known/apple-app-site-association"), "utf8"));
const assetlinks = JSON.parse(fs.readFileSync(path.join(ROOT, "public/.well-known/assetlinks.json"), "utf8"));

test("website links map to the matching in-app route", () => {
  const cases: Array<[string, string | null]> = [
    ["https://vedantayojana.org/library/margazhi-thingalil-tiruppavai/day-30-vangak-kadal-kadainda/", "/library/margazhi-thingalil-tiruppavai/day-30-vangak-kadal-kadainda"],
    ["https://vedantayojana.org/library/srimad-bhagavad-gita/", "/library/srimad-bhagavad-gita"],
    ["https://vedantayojana.org/library/", "/library"],
    ["https://vedantayojana.org/divya-desams/introduction/", "/divya-desams/introduction"],
    ["https://vedantayojana.org/whats-new/?announcementId=2027-01-14-tiruppavai-day-30", "/whats-new?announcementId=2027-01-14-tiruppavai-day-30"],
    ["https://www.vedantayojana.org/library/x/y/#p3", "/library/x/y"],
    ["https://VEDANTAYOJANA.ORG/library/x/", "/library/x"],
    ["vedantayojana://library/x/y", "/library/x/y"],
    ["https://vedantayojana.org/about/", null],
    ["https://vedantayojana.org/", null],
    ["https://vedantayojana.org/libraryx/", null],
    ["http://vedantayojana.org/library/x/", null],
    ["https://example.org/library/x/", null],
    ["not a url", null],
    [null, null],
  ];
  for (const [url, expected] of cases) assert.equal(appPathFromUrl(url), expected, String(url));
});

test("isAtPath ignores the query and a trailing slash", () => {
  assert.ok(isAtPath("/library/a/b", "/library/a/b"));
  assert.ok(isAtPath("/whats-new?announcementId=x", "/whats-new"));
  assert.ok(isAtPath("/library/a", "/library/a/"));
  assert.ok(!isAtPath("/library/a/b", "/"));
});

test("unmatched routes fall back to their section, or Home", () => {
  assert.equal(fallbackPathFor("/library/a/b/c"), "/library");
  assert.equal(fallbackPathFor("/divya-desams/x/y"), "/divya-desams");
  assert.equal(fallbackPathFor("/whats-new/abc"), "/whats-new");
  assert.equal(fallbackPathFor("/nowhere"), "/");
  assert.equal(fallbackPathFor(undefined), "/");
});

test("every handled prefix has an app screen, an iOS component and an Android intent filter", () => {
  const routes = path.join(MOBILE, "app/(tabs)");
  const components = aasa.applinks.details[0].components.map((c: { "/": string }) => c["/"]);
  const filters = appJson.android.intentFilters.filter((f: { autoVerify?: boolean }) => f.autoVerify);
  const androidPrefixes = filters.flatMap((f: { data: Array<{ pathPrefix?: string }> }) => f.data.map((d) => d.pathPrefix));
  for (const prefix of APP_LINK_PREFIXES) {
    const name = prefix.slice(1);
    assert.ok(fs.existsSync(path.join(routes, name)) || fs.existsSync(path.join(routes, name + ".tsx")), `app screen for ${prefix}`);
    assert.ok(components.some((c: string) => c === `${prefix}/*` || c === `${prefix}*`), `iOS component for ${prefix}`);
    assert.ok(androidPrefixes.includes(prefix), `Android intent filter for ${prefix}`);
  }
});

test("chapter, book and Divya Desam routes use the website's path segments", () => {
  for (const route of ["library/[book].tsx", "library/[book]/[chapter].tsx", "divya-desams/[slug].tsx", "divya-desams/introduction.tsx"]) {
    assert.ok(fs.existsSync(path.join(MOBILE, "app/(tabs)", route)), route);
    const web = path.join(ROOT, "app", route.replace(/\.tsx$/, ""), "page.tsx");
    assert.ok(fs.existsSync(web), `website route ${web}`);
  }
});

test("the app and the association files name the same app", () => {
  const appId = `LT35SU8J8M.${appJson.ios.bundleIdentifier}`;
  assert.deepEqual(aasa.applinks.details[0].appIDs, [appId]);
  assert.ok(appJson.ios.associatedDomains.includes("applinks:vedantayojana.org"));
  const target = assetlinks[0].target;
  assert.equal(target.package_name, appJson.android.package);
  assert.ok(assetlinks[0].relation.includes("delegate_permission/common.handle_all_urls"));
  for (const fp of target.sha256_cert_fingerprints) assert.match(fp, /^([0-9A-F]{2}:){31}[0-9A-F]{2}$/);
  for (const filter of appJson.android.intentFilters.filter((f: { autoVerify?: boolean }) => f.autoVerify)) {
    for (const d of filter.data) {
      assert.equal(d.scheme, "https");
      assert.equal(d.host, "vedantayojana.org");
    }
    assert.ok(filter.category.includes("BROWSABLE") && filter.category.includes("DEFAULT"));
  }
});

const CHAPTER = "https://vedantayojana.org/library/margazhi-thingalil-tiruppavai/day-30-vangak-kadal-kadainda/";
const CHAPTER_ROUTE = "/library/margazhi-thingalil-tiruppavai/day-30-vangak-kadal-kadainda";

test("regression: a link received during the welcome screen opens once navigation is ready", () => {
  const links = createAppLinkHolder();
  links.receive(CHAPTER, true); // welcome showing: expo-router has no navigator and drops this event
  assert.equal(links.take(false, "/"), null, "nothing opens before navigation is ready");
  assert.equal(links.take(true, "/"), CHAPTER_ROUTE, "opens the chapter once ready");
  assert.equal(links.take(true, "/"), null, "opens only once");
});

test("regression: a link received during first-launch setup opens once navigation is ready", () => {
  const links = createAppLinkHolder();
  links.receiveInitial("https://vedantayojana.org/divya-desams/", true); // normal launch, then setup
  links.receive("https://vedantayojana.org/divya-desams/introduction/", true); // tapped while setup shows
  assert.equal(links.take(true, "/"), "/divya-desams/introduction", "the latest link wins");
});

test("a held link is not opened again when expo-router already restored it from the launch URL", () => {
  const links = createAppLinkHolder();
  links.receiveInitial(CHAPTER, true);
  assert.equal(links.take(true, CHAPTER_ROUTE + "/"), null);
});

test("a cold-start link that resolves late does not replace a link tapped since", () => {
  const links = createAppLinkHolder();
  links.receive("https://vedantayojana.org/whats-new/", true);
  links.receiveInitial(CHAPTER, true);
  assert.equal(links.take(true, "/"), "/whats-new");
});

test("links after navigation is up are left to expo-router, and other links are never held", () => {
  const links = createAppLinkHolder();
  links.receive("https://vedantayojana.org/about/", true);
  links.receive("https://example.org/library/x/", true);
  links.receive(CHAPTER, false); // app already past welcome and setup
  assert.equal(links.take(true, "/"), null);
  links.receive(CHAPTER, true); // nothing is held after the one replay
  assert.equal(links.take(true, "/"), null);
});

test("the root layout wires the holder to link events and to navigation readiness", () => {
  const layout = fs.readFileSync(path.join(MOBILE, "app/_layout.tsx"), "utf8");
  assert.match(layout, /useHeldAppLink\(!seenWelcome \|\| onboarded !== true\)/, "held while welcome or setup shows");
  assert.match(layout, /Linking\.addEventListener\("url", \(\{ url \}\) => links\.receive\(url, gatedRef\.current\)\)/);
  assert.match(layout, /links\.receiveInitial\(url, gatedRef\.current\)/);
  assert.match(layout, /Boolean\(useRootNavigationState\(\)\?\.key\)/, "replay waits for a ready navigator");
  assert.match(layout, /held\.take\(ready, pathname\)[\s\S]{0,60}router\.push\(target/);
  assert.match(layout, /<AppLinkReplay held=\{heldLink\} \/>/);
  assert.ok(fs.existsSync(path.join(MOBILE, "app/+not-found.tsx")));
});
