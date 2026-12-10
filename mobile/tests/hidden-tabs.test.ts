import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * expo-router 58 turns `href: null` on a Tabs.Screen into `hidden: true`, and a
 * focused hidden tab is immediately replaced with the first tab
 * (expo-router/build/standard-navigation/useVisibleTabsWithRedirect.js). A
 * screen the app opens itself must therefore hide only its tab-bar button
 * (tabBarButton / tabBarItemStyle), never use `href: null`, or opening it
 * bounces straight back to Home ("See all updates" doing nothing).
 */

const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LAYOUT = path.join(MOBILE, "app/(tabs)/_layout.tsx");
const layout = fs.readFileSync(LAYOUT, "utf8");

/** Each <Tabs.Screen name="…"> with the text of its props, up to the next screen. */
function screens(): Array<{ name: string; text: string }> {
  const parts = layout.split(/<Tabs\.Screen\b/).slice(1);
  return parts.map((p) => ({ name: p.match(/name="([^"]+)"/)?.[1] ?? "", text: p.split(/<\/Tabs>|<Tabs\.Screen\b/)[0] }));
}

/** Every literal route the app's own code opens: router.push/replace/navigate("/x"), href="/x", pathname: "/x". */
function openedRoutes(): Set<string> {
  const found = new Set<string>();
  const walk = (dir: string) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      if (e.name === "node_modules" || e.name.startsWith(".")) continue;
      const f = path.join(dir, e.name);
      if (e.isDirectory()) walk(f);
      else if (/\.tsx?$/.test(e.name) && !f.includes(`${path.sep}tests${path.sep}`)) {
        const src = fs.readFileSync(f, "utf8");
        for (const m of src.matchAll(/(?:\.(?:push|replace|navigate)\(\s*|href=\{?\s*|pathname:\s*)["'`]\/([a-z0-9-]+)/g)) found.add(m[1]);
      }
    }
  };
  walk(MOBILE);
  return found;
}

test("a tab screen the app opens itself is not hidden with href: null (expo-router would bounce it to Home)", () => {
  const opened = openedRoutes();
  assert.ok(opened.has("whats-new"), "Home's 'See all updates' and push notifications open /whats-new");
  const bounced = screens().filter((s) => /href:\s*null/.test(s.text) && opened.has(s.name)).map((s) => s.name);
  assert.deepEqual(bounced, []);
});

test("What's New stays a tab without a tab-bar button", () => {
  const whatsNew = screens().find((s) => s.name === "whats-new");
  assert.ok(whatsNew, "whats-new is declared in (tabs)/_layout.tsx");
  assert.match(whatsNew.text, /tabBarButton:\s*\(\)\s*=>\s*null/);
  assert.match(whatsNew.text, /tabBarItemStyle:\s*\{\s*display:\s*"none"\s*\}/);
});
