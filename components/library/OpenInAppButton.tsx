"use client";

import { useEffect, useState } from "react";
import { useT } from "@/lib/ui-strings";
import { APP_STORE_URL, RELEASES_URL, appChapterUrl, detectPlatform, type Platform } from "@/lib/open-in-app";

/**
 * Phones only: a button that opens this chapter in the installed Vedanta
 * Yojana app. Web links cannot yet open the app by themselves (no
 * Universal Links / App Links), so readers arriving from WhatsApp or
 * Instagram get one tap into the app. If the app does not open (the page
 * is still showing after a moment), the store links appear instead.
 * Rendered after hydration only, so the static page is the same for all.
 */
export function OpenInAppButton({ bookSlug, chapterSlug }: { bookSlug: string; chapterSlug: string }) {
  const t = useT();
  const [platform, setPlatform] = useState<Platform>(null);
  const [showStores, setShowStores] = useState(false);

  useEffect(() => {
    setPlatform(detectPlatform(navigator.userAgent, navigator.maxTouchPoints));
  }, []);

  if (!platform) return null;

  const onClick = () => {
    window.setTimeout(() => {
      if (document.visibilityState === "visible") setShowStores(true);
    }, 1500);
  };

  return (
    <div className="space-y-2">
      <a
        href={appChapterUrl(bookSlug, chapterSlug)}
        onClick={onClick}
        className="flex w-full items-center justify-center rounded-md bg-[var(--accent)] px-4 py-3 text-center font-medium text-[var(--on-accent)]"
      >
        {t("openInApp")}
      </a>
      {showStores ? (
        <p className="text-center text-sm text-[var(--muted)]">
          {t("openInAppMissing")}{" "}
          <a className="underline" href={platform === "ios" ? APP_STORE_URL : RELEASES_URL}>
            {platform === "ios" ? "App Store" : "Android"}
          </a>
        </p>
      ) : null}
    </div>
  );
}
