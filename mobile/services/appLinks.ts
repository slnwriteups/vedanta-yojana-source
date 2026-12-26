/**
 * Verified links into the app: https://vedantayojana.org/library/…,
 * /divya-desams/… and /whats-new, the paths that
 * public/.well-known/apple-app-site-association and app.json's Android
 * intent filter hand to the app. Also the app's own vedantayojana:// scheme.
 *
 * Pure (no React Native imports) so the tests can load it directly.
 */

export const APP_LINK_HOSTS = ["vedantayojana.org", "www.vedantayojana.org"] as const;
export const APP_LINK_SCHEME = "vedantayojana:";
export const APP_LINK_PREFIXES = ["/library", "/divya-desams", "/whats-new"] as const;

function stripTrailingSlash(path: string): string {
  const trimmed = path.replace(/\/+$/, "");
  return trimmed === "" ? "/" : trimmed;
}

function isAppPath(path: string): boolean {
  return APP_LINK_PREFIXES.some((prefix) => path === prefix || path.startsWith(prefix + "/"));
}

/**
 * The in-app route for a link the app was opened with, or null when the link
 * is not one the app handles. Keeps the query (the What's New screen reads
 * ?announcementId=), drops the fragment and the website's trailing slash.
 */
export function appPathFromUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  let path: string;
  if (parsed.protocol === "https:" && (APP_LINK_HOSTS as readonly string[]).includes(parsed.hostname.toLowerCase())) {
    path = parsed.pathname;
  } else if (parsed.protocol === APP_LINK_SCHEME) {
    // vedantayojana://library/x parses with "library" as the host.
    path = "/" + [parsed.hostname, parsed.pathname.replace(/^\/+/, "")].filter(Boolean).join("/");
  } else {
    return null;
  }
  try {
    path = decodeURI(path);
  } catch {
    return null;
  }
  path = stripTrailingSlash(path.replace(/\/{2,}/g, "/"));
  if (!isAppPath(path)) return null;
  return path + parsed.search;
}

/** Whether the app is already showing `target` (an appPathFromUrl result). */
export function isAtPath(target: string, pathname: string | null | undefined): boolean {
  const bare = target.split("?")[0];
  return stripTrailingSlash(decodeURI(pathname ?? "")) === bare;
}

/**
 * Where an unmatched in-app route should land: the section it was under
 * (/library, /divya-desams, /whats-new) when it was under one, else Home.
 */
export function fallbackPathFor(pathname: string | null | undefined): string {
  const path = stripTrailingSlash(pathname ?? "/");
  return APP_LINK_PREFIXES.find((prefix) => path === prefix || path.startsWith(prefix + "/")) ?? "/";
}

/**
 * Holds a link that arrives while the welcome or setup screen is showing,
 * when expo-router has no navigator and drops link events. Used by
 * useHeldAppLink / AppLinkReplay in app/_layout.tsx.
 *
 * - receive(url, gated): a link event. Held only while gated; once the app's
 *   navigator is up, expo-router handles link events itself.
 * - receiveInitial(url, gated): the link that cold-started the app. Held only
 *   while gated, and never over a link that arrived since.
 * - take(ready, pathname): once navigation is ready, the held route to open,
 *   at most once; null when nothing is held or the app is already there.
 */
export function createAppLinkHolder() {
  let held: string | null = null;
  let taken = false;
  return {
    receive(url: string | null | undefined, gated: boolean): void {
      const path = appPathFromUrl(url);
      if (path && gated && !taken) held = path;
    },
    receiveInitial(url: string | null | undefined, gated: boolean): void {
      const path = appPathFromUrl(url);
      if (path && gated && !taken && held === null) held = path;
    },
    take(ready: boolean, pathname: string | null | undefined): string | null {
      if (!ready || taken) return null;
      taken = true;
      const target = held;
      held = null;
      return target && !isAtPath(target, pathname) ? target : null;
    },
  };
}

export type AppLinkHolder = ReturnType<typeof createAppLinkHolder>;
