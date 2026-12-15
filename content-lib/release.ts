/**
 * Timed release for Library chapters: a chapter with `publishAt` stays
 * hidden until that moment, on the website and in the app, so a daily
 * series (Mārgazhi Thingalil Tiruppāvai) can ship all at once and still
 * open one post a day. The check runs on the reader's clock, so no deploy
 * or app update is needed on the day itself.
 *
 * A chapter without `publishAt` is always released.
 */

export interface MaybeTimed {
  publishAt?: string | null;
}

/** True once `publishAt` has passed (or when there is none). An unparseable value counts as unreleased. */
export function isReleased(publishAt: string | null | undefined, now: number): boolean {
  if (!publishAt) return true;
  const at = Date.parse(publishAt);
  return Number.isFinite(at) && at <= now;
}

/** The released items, in their original order. */
export function releasedOnly<T extends MaybeTimed>(items: readonly T[], now: number): T[] {
  return items.filter((item) => isReleased(item.publishAt, now));
}

/** Milliseconds until the next of these items is released, or null when none is pending. */
export function msUntilNextRelease(items: readonly MaybeTimed[], now: number): number | null {
  let soonest: number | null = null;
  for (const item of items) {
    if (!item.publishAt) continue;
    const at = Date.parse(item.publishAt);
    if (Number.isFinite(at) && at > now && (soonest === null || at < soonest)) soonest = at;
  }
  return soonest === null ? null : soonest - now;
}
