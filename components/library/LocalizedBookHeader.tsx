"use client";

import { useMemo } from "react";
import type { PublicBook } from "@/lib/public-content";
import { localizeBook } from "@/content-lib/i18n.ts";
import { useLanguage } from "@/lib/language-context";
import { useTheme } from "@/lib/theme";
import { sectionTint } from "@/lib/section-tints";
import { bookCoverAsset } from "@/lib/book-covers";
import { ResourceLinks } from "@/components/divya-desams/ResourceLinks";
import { BookAudio } from "@/components/library/BookAudio";

/**
 * Localizes a Book detail page's own title/description (content-lib/
 * i18n.ts's localizeBook). The title is tinted with this book's own
 * section-identity color, matching mobile's book screen
 * (mobile/app/(tabs)/library/[book].tsx) -- previously plain foreground
 * text on web, the one place mobile's per-book color coding didn't
 * reach at all. A book with resources (its stotram's PDFs) lists them
 * under the description, the way a Divya Desam lists its pasuram PDFs.
 * A book with a recording (audioUrl) shows a player above those PDFs.
 */
export function LocalizedBookHeader({ book }: { book: PublicBook }) {
  const { language } = useLanguage();
  const theme = useTheme();
  const localized = useMemo(() => localizeBook(book, language), [book, language]);
  const cover = bookCoverAsset(book.slug);

  return (
    <>
      <h1 className="page-title" style={{ color: sectionTint(book.slug, theme) }}>
        {localized.title}
      </h1>
      {cover ? (
        // The book's cover artwork, directly under its title.
        <img
          src={cover}
          alt=""
          className="w-44 rounded-md border border-[var(--border)] bg-[var(--border)] shadow-sm sm:w-52"
          width={400}
          height={600}
        />
      ) : null}
      {localized.description ? (
        <p className="prose-body max-w-2xl text-[var(--muted)]">{localized.description}</p>
      ) : null}
      {book.audioUrl ? <BookAudio url={book.audioUrl} language={language} /> : null}
      <ResourceLinks resources={book.resources} language={language} />
    </>
  );
}
