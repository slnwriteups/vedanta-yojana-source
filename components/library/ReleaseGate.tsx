"use client";

import { useEffect, useState, type ReactNode } from "react";
import { isReleased } from "@/content-lib/release.ts";
import { useLanguage } from "@/lib/language-context";
import { chapterOpensLabel } from "@/lib/ui-strings";

/**
 * Website side of timed release (content-lib/release.ts). Pages are
 * pre-rendered, so the build decides the first render (`releasedAtBuild`,
 * which keeps hydration stable and lets released posts reach search
 * engines); the reader's clock then takes over, and a pending chapter
 * opens on its own at `publishAt` without a reload or a new deploy.
 */
export function useReleased(publishAt: string | null | undefined, releasedAtBuild: boolean): boolean {
  const [released, setReleased] = useState(releasedAtBuild);
  useEffect(() => {
    const check = () => setReleased(isReleased(publishAt, Date.now()));
    check();
    if (!publishAt) return;
    const wait = Date.parse(publishAt) - Date.now();
    // setTimeout overflows past ~24.8 days; a page open that long rechecks on reload.
    if (!(wait > 0 && wait < 2 ** 31 - 1)) return;
    const id = setTimeout(check, wait + 250);
    return () => clearTimeout(id);
  }, [publishAt]);
  return released;
}

/** Renders `children` once released, `fallback` (default nothing) until then. */
export function ReleaseGate({
  publishAt,
  releasedAtBuild,
  children,
  fallback = null,
}: {
  publishAt?: string | null;
  releasedAtBuild: boolean;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return <>{useReleased(publishAt, releasedAtBuild) ? children : fallback}</>;
}

/** The "opens on …" notice shown in place of a chapter that is not out yet. */
export function ChapterNotYetOpen({ publishAt, kind }: { publishAt: string; kind: "book" | "blog" }) {
  const { language } = useLanguage();
  return <p className="prose-body text-[var(--muted)]">{chapterOpensLabel(language, publishAt, kind)}</p>;
}
