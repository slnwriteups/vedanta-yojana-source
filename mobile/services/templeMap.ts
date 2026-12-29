/**
 * The interactive map of the 108 Divya Desams (public/temple-map/ on the
 * website). Its address must not start with /divya-desams: Android App
 * Links (app.json intentFilters) send every such address back into this app.
 */
export const TEMPLE_MAP_URL = "https://vedantayojana.org/temple-map/";

export function templeMapUrl(language: string | null): string {
  return `${TEMPLE_MAP_URL}?lang=${language ?? "en"}`;
}

export type MapLink = { kind: "map" } | { kind: "temple"; slug: string } | { kind: "external" } | { kind: "blocked" };

/** Where a link tapped inside the map goes: the map itself, the app's own temple screen, or outside the app. */
export function classifyMapLink(url: string): MapLink {
  if (url === "about:blank") return { kind: "map" };
  if (/^tel:\+?[\d-]+$/.test(url)) return { kind: "external" };
  const match = url.match(/^https:\/\/([^/?#]+)([^?#]*)/);
  if (!match) return { kind: "blocked" };
  const [, host, pathname] = match;
  if (host === "vedantayojana.org") {
    if (pathname.startsWith("/temple-map/")) return { kind: "map" };
    const temple = pathname.match(/^\/divya-desams\/([a-z0-9-]+)\/?$/);
    if (temple) return { kind: "temple", slug: temple[1] };
  }
  return { kind: "external" };
}

/**
 * What the map page reports (public/temple-map/app.js, tell()): whether it
 * is in full-screen mode. Null for anything else, or from any other page.
 */
export function readMapMessage(url: string, data: string): { full: boolean } | null {
  if (!url.startsWith(TEMPLE_MAP_URL)) return null;
  try {
    const message: unknown = JSON.parse(data);
    if (typeof message !== "object" || message === null) return null;
    const { type, full } = message as { type?: unknown; full?: unknown };
    return type === "temple-map" && typeof full === "boolean" ? { full } : null;
  } catch {
    return null;
  }
}

/**
 * Tells the page how much of the screen's edges the phone uses. Android's
 * web view does not always report it, so the app does.
 */
export function mapInsetsScript(insets: { top: number; right: number; bottom: number; left: number }): string {
  const set = (["top", "right", "bottom", "left"] as const)
    .map((side) => `s.setProperty('--app-${side}','${Math.max(0, Math.round(insets[side]))}px');`)
    .join("");
  return `(function(){var s=document.documentElement.style;${set}})();true;`;
}

/** The phone's Back button in full screen: closes an open panel first, then leaves full screen. */
export const MAP_BACK_SCRIPT = "window.DD_MAP&&window.DD_MAP.back();true;";
