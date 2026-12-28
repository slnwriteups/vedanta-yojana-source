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
