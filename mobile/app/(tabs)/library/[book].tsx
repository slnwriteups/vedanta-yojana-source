import { useEffect, useState } from "react";
import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import { FlatList, Image, StyleSheet, Text, View } from "react-native";
import { ContentCard } from "../../../components/ContentCard";
import { DraftBadge } from "../../../components/DraftBadge";
import { BookDownloadControl } from "../../../components/BookDownloadControl";
import { Section } from "../../../components/Section";
import { PasuramResource } from "../../../components/PasuramResource";
import { BookAudioPlayer } from "../../../components/BookAudioPlayer";
import { isPasuramAvailable } from "../../../services/pasuramOfflineService.ts";
import { layout, spacing, typography, useTheme } from "../../../theme";
import { sectionTint } from "../../../section-tints.ts";
import { bookCoverAsset } from "../../../book-covers.ts";
import { localizeBook, localizeChapterSummary } from "../../../../content-lib/i18n.ts";
import { useLanguage } from "../../../language-context.ts";
import { downloadBook, isBookAvailable } from "../../../services/bookOfflineService.ts";
import { chapterOrdinalLabel, useT } from "../../../ui-strings.ts";
import { releasedOnly } from "../../../../content-lib/release.ts";
import { chapterRows, type ChapterListRow } from "../../../../content-lib/library-parts.ts";
import { getLibraryCatalogEntry, syncLibraryCatalog } from "../../../services/libraryCatalogService.ts";
import type { CatalogEntry } from "../../../services/libraryCatalogCore.ts";
import type { ChapterSummary } from "../../../content-lib/loader.ts";

/**
 * Phase 6C -- unchanged ordering/data behavior from Phase 6B (chapters
 * stay in their own ascending `order`, never re-sorted), theme-aware
 * styling only.
 *
 * UI/UX pass: this book's section-tints.ts color carries through from
 * the Library index (same tint, same monogram letter absent since a
 * chapter list doesn't need one) as the title color and every chapter
 * row's edge stripe -- one consistent thread of color per book, not
 * just on its index card.
 *
 * Content-update architecture: resolves this book from the merged
 * catalog (services/libraryCatalogService.ts), not the bundled-only
 * loadBook()/loadChapters() -- a slug the remote manifest knows about
 * but this APK build's bundled snapshot never bundled (a genuinely new
 * book) must still open correctly here, with no app update. Also
 * re-runs syncLibraryCatalog() on mount as a safety net for someone
 * deep-linking straight to a brand new book's URL before the Library
 * index screen's own sync has ever run in this session.
 *
 * Read-online-then-download: a chapter row is never permanently gated
 * behind the explicit Download button in BookDownloadControl.tsx above
 * it -- tapping any chapter of a book that isn't downloaded yet
 * transparently fetches the whole book (the same downloadBook() the
 * button itself calls) and opens straight into that chapter once it
 * lands, so reading online never requires a separate, deliberate
 * "download first" step. That fetch also PERSISTS the book locally as a
 * side effect (there is no lighter-weight "view without saving" path in
 * this architecture -- the book payload is fetched as one unit either
 * way), so the very next chapter opens instantly and the book keeps
 * working offline afterward. Offline, with no cached copy, the fetch
 * simply fails and the tap surfaces that inline rather than opening
 * anything -- there is no server to silently fall back to.
 *
 * A book with resources (its stotram's PDFs) lists them under the
 * description, opened from the bundled Pasuram archive exactly like a
 * Divya Desam's pasurams. Only resources this build actually bundles are
 * shown, so a book that arrives through the remote catalog before an app
 * update never shows a button that can't open.
 *
 * A book with a recording (BookSchema.audioUrl, the chanted Tiruppāvai)
 * shows a player above those PDFs, so a reader can listen while
 * following in the script of their choice.
 */
export default function LibraryBookScreen() {
  const { book: bookSlug } = useLocalSearchParams<{ book: string }>();
  const router = useRouter();
  const theme = useTheme();
  const { language } = useLanguage();
  const t = useT();
  // Hook calls must stay unconditional (before the `if (!entry)` early
  // return below), even though bookSlug can't meaningfully change
  // without this whole screen remounting via expo-router.
  const [downloaded, setDownloaded] = useState(() => isBookAvailable(bookSlug));
  const [entry, setEntry] = useState<CatalogEntry | null>(() => getLibraryCatalogEntry(bookSlug));
  const [openingSlug, setOpeningSlug] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    syncLibraryCatalog().then(() => {
      if (!cancelled) setEntry(getLibraryCatalogEntry(bookSlug));
    });
    return () => {
      cancelled = true;
    };
  }, [bookSlug]);

  const book = entry ? localizeBook(entry.book, language) : null;

  if (!book || !entry) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Stack.Screen options={{ title: t("notFoundTitle") }} />
        <Text style={[styles.empty, { color: theme.colors.muted }]}>{t("bookNotFound")}</Text>
      </View>
    );
  }

  // Timed chapters (content-lib/release.ts) appear on their day.
  const chapters = releasedOnly(entry.chapters, Date.now()).map((c) => localizeChapterSummary(c, language));
  const tint = sectionTint(book.slug, theme.scheme);

  async function openChapter(chapterSlug: string) {
    if (!downloaded) {
      setOpenError(null);
      setOpeningSlug(chapterSlug);
      const result = await downloadBook(book!.slug);
      setOpeningSlug(null);
      if (!result.success) {
        setOpenError(result.error ?? null);
        return;
      }
      setDownloaded(true);
    }
    router.push(`/library/${book!.slug}/${chapterSlug}` as never);
  }

  // Chapters grouped by place, if the book has places, then by part: a
  // heading row for each, then the chapters; numbering continues across
  // the whole book.
  const rows: ChapterRow[] = chapterRows(book, chapters);

  function renderRow({ item: row }: { item: ChapterRow }) {
    if ("placeHeading" in row) {
      return <Text style={[styles.placeHeading, { color: theme.colors.foreground }]}>{row.placeHeading}</Text>;
    }
    if ("heading" in row) {
      return <Text style={[styles.partHeading, { color: theme.colors.foreground }]}>{row.heading}</Text>;
    }
    const { item, index } = row;
    return (
      <ContentCard
        title={item.title}
        subtitle={openingSlug === item.slug ? t("bookDownloading") : chapterOrdinalLabel(language, index + 1, book?.kind ?? "book")}
        status={item.status}
        needsReview={item.migration.needsReview}
        tintColor={tint}
        disabled={openingSlug !== null}
        onPress={() => openChapter(item.slug)}
      />
    );
  }

  const cover = bookCoverAsset(book.slug);
  const resources = entry.book.resources.filter((resource) => isPasuramAvailable(resource.url));
  // Scrolls with the chapter list (ListHeaderComponent) rather than staying
  // fixed above it, so the full-size cover never crowds out the chapters.
  const header = (
    <View style={styles.header}>
      <DraftBadge status={book.status} needsReview={book.migration.needsReview} />
      <Text style={[styles.title, { color: tint }]}>{book.title}</Text>
      {cover !== null ? (
        <Image source={cover} style={styles.cover} resizeMode="contain" accessibilityIgnoresInvertColors />
      ) : null}
      {book.description ? (
        <Text style={[styles.description, { color: theme.colors.muted }]}>{book.description}</Text>
      ) : null}
      {entry.book.audioUrl ? (
        <Section heading={t("listenHeading")}>
          <View style={styles.listen}>
            <Text style={[styles.description, { color: theme.colors.muted }]}>{t("listenHint")}</Text>
            <BookAudioPlayer url={entry.book.audioUrl} title={book.title} />
          </View>
        </Section>
      ) : null}
      {resources.length > 0 ? (
        <Section heading={t(resources.every((resource) => resource.type === "stotram-pdf") ? "stotramResourcesHeading" : "pasuramResourcesHeading")}>
          <View style={styles.linkList}>
            {resources.map((resource, index) => (
              <PasuramResource
                key={`${resource.url}-${index}`}
                url={resource.url}
                language={resource.language}
                type={resource.type}
              />
            ))}
          </View>
          <Text style={[styles.resourceAttribution, { color: theme.colors.muted }]}>{t("pasuramSourceAttribution")}</Text>
        </Section>
      ) : null}
      <BookDownloadControl bookSlug={book.slug} onAvailabilityChange={setDownloaded} />
      {openError ? (
        <Text style={[styles.openError, { color: theme.colors.foreground }]} numberOfLines={2}>
          {t("bookDownloadFailed")}
          {openError ? `: ${openError}` : ""}
        </Text>
      ) : null}
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Stack.Screen options={{ title: book.title }} />
      {chapters.length > 0 ? (
        <FlatList
          ListHeaderComponent={header}
          data={rows}
          keyExtractor={(row) => ("placeHeading" in row ? `place:${row.placeHeading}` : "heading" in row ? `part:${row.heading}` : row.item.slug)}
          renderItem={renderRow}
          contentContainerStyle={styles.list}
        />
      ) : (
        <>
          {header}
          <Text style={[styles.empty, { color: theme.colors.muted }]}>{t("noChaptersYet")}</Text>
        </>
      )}
    </View>
  );
}

type ChapterRow = ChapterListRow<ChapterSummary>;

const styles = StyleSheet.create({
  container: { flex: 1 },
  placeHeading: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xs,
    fontSize: typography.title,
    fontWeight: "700",
  },
  partHeading: {
    paddingHorizontal: layout.screenPadding,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
    fontSize: typography.heading,
    fontWeight: "700",
  },
  header: {
    padding: layout.screenPadding,
    gap: spacing.xs,
  },
  list: {
    paddingBottom: layout.tabBarClearance,
  },
  linkList: {
    gap: spacing.xs,
  },
  listen: {
    gap: spacing.sm,
  },
  resourceAttribution: {
    fontSize: typography.small,
    marginTop: spacing.xs,
  },
  title: {
    fontSize: typography.title,
    fontWeight: "700",
  },
  cover: {
    width: 180,
    height: 270,
    borderRadius: 6,
    alignSelf: "center",
    marginVertical: spacing.sm,
  },
  description: {
    fontSize: typography.body,
  },
  openError: {
    fontSize: typography.small,
  },
  empty: {
    padding: layout.screenPadding,
    fontSize: typography.body,
  },
});
