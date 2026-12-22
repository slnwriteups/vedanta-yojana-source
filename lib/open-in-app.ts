/** Helpers for OpenInAppButton: which phone the reader is on, and the app's own link to a chapter. */
const APP_SCHEME = "vedantayojana";
export const APP_STORE_URL = "https://apps.apple.com/app/vedanta-yojana/id6817639347";
export const RELEASES_URL = "https://github.com/slnwriteups/vedanta-yojana-releases/releases";

export type Platform = "ios" | "android" | null;

/** iPhone/iPad (including iPadOS, which reports itself as a Mac with touch) or Android; null elsewhere. */
export function detectPlatform(userAgent: string, maxTouchPoints = 0): Platform {
  if (/android/i.test(userAgent)) return "android";
  if (/iphone|ipad|ipod/i.test(userAgent)) return "ios";
  if (/macintosh/i.test(userAgent) && maxTouchPoints > 1) return "ios";
  return null;
}

/** The app's own link to the same chapter; Expo Router maps it to library/[book]/[chapter]. */
export function appChapterUrl(bookSlug: string, chapterSlug: string): string {
  return `${APP_SCHEME}://library/${encodeURIComponent(bookSlug)}/${encodeURIComponent(chapterSlug)}`;
}

