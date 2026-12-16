"use client";

import { translateUi } from "@/lib/ui-strings";
import type { LanguageCode } from "@/lib/preferences";

/**
 * A book's recording (BookSchema.audioUrl -- the chanted Tiruppāvai for
 * Mārgazhi Thingalil Tiruppāvai), streamed from its URL with the
 * browser's own audio controls, above the PDFs in each script so a
 * reader can listen while following in the script of their choice.
 * preload="none": nothing is downloaded until the reader presses Play.
 */
export function BookAudio({ url, language }: { url: string; language: LanguageCode | null }) {
  return (
    <section aria-labelledby="book-audio-heading" className="space-y-3">
      <h2 id="book-audio-heading" className="section-heading">
        {translateUi("listenHeading", language)}
      </h2>
      <p className="prose-body max-w-2xl text-[var(--muted)]">{translateUi("listenHint", language)}</p>
      <audio controls preload="none" src={url} className="w-full max-w-xl" aria-labelledby="book-audio-heading" />
    </section>
  );
}
