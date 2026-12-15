import type { Metadata } from "next";
import { groupByPlace } from "@/content-lib/library-parts.ts";
import { notFound } from "next/navigation";
import { MovedPage } from "@/components/shared/MovedPage";
import { RENAMED_BOOK_SLUGS } from "@/content-lib/book-slug-aliases";
import { loadBook, loadBooks, loadChapters } from "@/content-lib/loader";
import { Breadcrumbs } from "@/components/shared/Breadcrumbs";
import { DraftBadge } from "@/components/shared/DraftBadge";
import { ChapterListItem } from "@/components/library/ChapterListItem";
import { ReleaseGate } from "@/components/library/ReleaseGate";
import { isReleased } from "@/content-lib/release.ts";
import { LocalizedBookHeader } from "@/components/library/LocalizedBookHeader";
import { LocalizedPartHeading } from "@/components/library/LocalizedPartHeading";
import { LocalizedPlaceHeading } from "@/components/library/LocalizedPlaceHeading";
import { LocalizedText } from "@/components/shared/LocalizedText";
import { JsonLd } from "@/components/seo/JsonLd";
import { pageMetadata, truncateForDescription } from "@/lib/metadata";
import { siteUrl } from "@/lib/site";
import { toChapterListEntry, toPublicBook } from "@/lib/public-content";

/**
 * Phase 5L -- real, loader-driven Book detail page.
 *
 * Chapter ordering: loadChapters() already returns chapters sorted
 * ascending by their own `order` field (content-lib/loader/index.ts),
 * which is the exact same sequence as the book's own `chapterOrder`
 * array (established and verified during the full-content migration/
 * validation phases) -- so no separate re-sort or renumbering happens
 * here. Chapter titles are rendered exactly as stored.
 */

/** Every Book URL to pre-render -- see the Divya Desam page for why. */
export function generateStaticParams() {
  // Renamed books keep their old URL as a redirect (content-lib/book-slug-aliases.ts).
  return [...loadBooks().map((book) => ({ book: book.slug })), ...Object.keys(RENAMED_BOOK_SLUGS).map((book) => ({ book }))];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ book: string }>;
}): Promise<Metadata> {
  const { book: bookSlug } = await params;
  const renamed = RENAMED_BOOK_SLUGS[bookSlug];
  if (renamed) return { robots: { index: false }, alternates: { canonical: siteUrl(`/library/${renamed}/`) } };
  const book = loadBook(bookSlug);
  if (!book) return { title: "Library" };

  return pageMetadata({
    title: book.title,
    description: book.description ? truncateForDescription(book.description) : undefined,
    path: `/library/${book.slug}`,
  });
}

export default async function LibraryBookPage({
  params,
}: {
  params: Promise<{ book: string }>;
}) {
  const { book: bookSlug } = await params;
  const renamed = RENAMED_BOOK_SLUGS[bookSlug];
  if (renamed) return <MovedPage path={`/library/${renamed}/`} />;
  const book = loadBook(bookSlug);
  if (!book) notFound();
  const chapters = loadChapters(bookSlug);

  return (
    <div className="space-y-8">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": book.kind === "blog" ? "Blog" : "Book",
          name: book.title,
          url: siteUrl(`/library/${book.slug}/`),
          ...(book.description ? { description: book.description } : {}),
        }}
      />
      <Breadcrumbs trail={[{ href: "/library", label: "Library" }]} current={book.title} />

      <div className="space-y-2">
        <DraftBadge status={book.status} needsReview={book.migration.needsReview} />
        <LocalizedBookHeader book={toPublicBook(book)} />
      </div>

      <div className="space-y-3">
        {chapters.length > 0 ? (
          // Chapters grouped by place, if the book has places, then by part
          // (a heading for each, then the chapters); numbering continues
          // across the whole book. A part titled like its place has no
          // heading of its own (groupByPlace sets its title to null).
          groupByPlace(book, chapters).map((place) => (
            <section key={place.parts[0].items[0].item.slug} className="space-y-3">
              {place.group ? <LocalizedPlaceHeading group={place.group} /> : null}
              {place.parts.map((group) => (
                <div key={group.items[0].item.slug} className="space-y-3">
                  {group.part && group.title !== null ? <LocalizedPartHeading part={group.part} level={place.group ? 3 : 2} /> : null}
                  <ol role="list" className="space-y-3" start={group.items[0].index + 1}>
                    {group.items.map(({ item: chapter, index }) => (
                      // Timed chapters (content-lib/release.ts) appear on their day.
                      <ReleaseGate key={chapter.slug} publishAt={chapter.publishAt} releasedAtBuild={isReleased(chapter.publishAt, Date.now())}>
                        <ChapterListItem bookSlug={book.slug} kind={book.kind} chapter={toChapterListEntry(chapter)} position={index + 1} />
                      </ReleaseGate>
                    ))}
                  </ol>
                </div>
              ))}
            </section>
          ))
        ) : (
          <LocalizedText stringKey="noChaptersYet" className="prose-body text-[var(--muted)]" />
        )}
      </div>
    </div>
  );
}
