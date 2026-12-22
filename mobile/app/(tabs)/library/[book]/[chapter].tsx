import { Stack, useLocalSearchParams, useRouter } from "expo-router";
import * as Haptics from "expo-haptics";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useEffect, useMemo, useRef, useState, type ComponentRef } from "react";
import {
  AccessibilityInfo,
  ActivityIndicator,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type NativeSyntheticEvent,
  type NativeScrollEvent,
} from "react-native";
import { findAdjacentChapters } from "../../../../content-lib/chapter-navigation.ts";
import { partLabelFor } from "../../../../../content-lib/library-parts.ts";
import { placeInlineImages } from "../../../../../content-lib/inline-images.ts";
import { DraftBadge } from "../../../../components/DraftBadge";
import { ContentImage } from "../../../../components/ContentImage";
import { Section } from "../../../../components/Section";
import { layout, radius, spacing, typography, useTheme } from "../../../../theme";
import { sectionTint } from "../../../../section-tints.ts";
import { localizeBook, localizeChapter } from "../../../../../content-lib/i18n.ts";
import {
  estimateReadingMinutes,
  paragraphsForReading,
  stripLeadingDuplicateTitle,
} from "../../../../../content-lib/text-format.ts";
import { useLanguage } from "../../../../language-context.ts";
import { useReadingPosition } from "../../../../reading-position-context.ts";
import { reportDepth } from "../../../../services/readingPingService.ts";
import { useBookmarks } from "../../../../bookmarks-context.ts";
import { chapterOpensLabel, chapterPositionLabel, minReadLabel, nowReadingAnnouncement, useT } from "../../../../ui-strings.ts";
import { isReleased, releasedOnly } from "../../../../../content-lib/release.ts";
import { downloadBook, getOfflineBookImageUri, isBookAvailable, loadOfflineBook } from "../../../../services/bookOfflineService.ts";
import { getLibraryCatalogEntry } from "../../../../services/libraryCatalogService.ts";
import type { MobileChapter as Chapter } from "../../../../../content-lib/mobile-content.ts";
import { CHAPTER_END_THRESHOLD } from "../../../../../content-lib/reading-progress.ts";

/**
 * Phase 6C -- the reading-comfort pass the brief asks for: a capped
 * reading measure (layout.maxContentWidth, centered), generous vertical
 * rhythm between paragraphs (Section already applies
 * typography.readingLineHeight), and a clear chapter header separated
 * from the body by real space rather than a thin rule. The chapter text
 * itself is completely untouched -- Section still only splits on
 * existing blank lines, never rewrites/summarizes/alters anything.
 *
 * Phase 6D -- previous/next chapter navigation (content-lib/
 * chapter-navigation.ts's pure findAdjacentChapters, over the same
 * ascending `order` loadChapters() already returns -- never re-sorted).
 * router.replace (not push) so the back button still returns to the
 * book's chapter list after paging through several chapters, rather than
 * growing a long stack of visited chapters. AccessibilityInfo
 * .announceForAccessibility fires the new chapter's title so a
 * VoiceOver/TalkBack user gets a spoken navigation announcement, since a
 * replace-based route change doesn't move focus the way a fresh screen
 * push does.
 *
 * UI/UX pass, Kindle/Apple Books cues: a thin scroll-position progress
 * bar (tinted per book, section-tints.ts) fixed above the ScrollView,
 * and a "X min read" estimate (estimateReadingMinutes) alongside the
 * existing "Chapter X of Y" label -- both purely derived, nothing
 * fabricated. `key={chapterSlug}` on the ScrollView forces a clean
 * remount on every chapter change (via the pager's router.replace, which
 * otherwise reuses the same component instance) so both the native
 * scroll position and the progress bar correctly reset to the top of
 * the new chapter, rather than carrying over the previous chapter's
 * scroll depth.
 *
 * Gesture pass: swipe left/right anywhere on the page turns to the
 * next/previous chapter (Kindle/Apple Books convention -- swipe left
 * advances, matching left-to-right reading order), on top of the
 * existing tap-based Previous/Next pager. Built with PanResponder
 * (React Native core, no new dependency) rather than
 * react-native-gesture-handler, which isn't installed elsewhere in
 * this app. `onMoveShouldSetPanResponder` only claims the gesture once
 * horizontal movement is both clearly larger than vertical AND past a
 * real threshold, so it never steals an ordinary vertical scroll --
 * verified by keeping normal scrolling intact after adding this.
 * `adjacentRef` holds the latest previous/next (kept in sync every
 * render below) so the single PanResponder instance, created once via
 * useRef, never closes over stale chapter-adjacency data as the reader
 * pages through the book.
 *
 * Sub-chapters, not a table of contents: a chapter with sections is
 * split into real chapters grouped under a part (BookPart.chapters,
 * content-lib/library-parts.ts), so there is no in-chapter jump-list.
 * Images with a placementAnchor sit directly after the paragraph they
 * illustrate (content-lib/inline-images.ts); the rest stay above the text.
 *
 * Bookmark toggle: a header-right button (BookmarksProvider.tsx,
 * bookmarks-context.ts) explicitly saves/unsaves the WHOLE chapter --
 * deliberately separate from recordChapterView above, which is
 * automatic and single-slot ("last chapter viewed"). A bookmark is only
 * ever added/removed by this direct tap, never inferred from reading
 * activity, and Home's "Bookmarks" section can hold any number of them.
 * Rendered through ScreenHeader's standard `options.headerRight` slot
 * (see components/ScreenHeader.tsx) rather than a bespoke prop.
 */
const SWIPE_DISTANCE_THRESHOLD = 60;
export default function LibraryChapterScreen() {
  const { book: bookSlug, chapter: chapterSlug } = useLocalSearchParams<{
    book: string;
    chapter: string;
  }>();
  const router = useRouter();
  const theme = useTheme();
  const { language } = useLanguage();
  const t = useT();
  const { recordChapterView, markBookFinished } = useReadingPosition();
  const { isBookmarked, toggleBookmark } = useBookmarks();
  const [progress, setProgress] = useState(0);
  /** Furthest point reached in the chapter currently open, for read depth. */
  const deepest = useRef(0);
  /** Whether the end of this chapter has been reached -- on the book's last chapter, that finishes the book. */
  const endReached = useRef(false);
  /** Visible height of the ScrollView, to tell when a short chapter fits on screen without scrolling. */
  const viewportHeight = useRef(0);
  const contentHeight = useRef(0);
  // The merged catalog, as the book screen uses: it also knows books that
  // arrived through the remote manifest after this build was bundled.
  const loadedBook = useMemo(() => getLibraryCatalogEntry(bookSlug)?.book ?? null, [bookSlug]);
  const book = loadedBook ? localizeBook(loadedBook, language) : null;
  // Memoized on bookSlug alone (not re-run on every scroll-driven
  // re-render, which setProgress below causes constantly): reads and
  // zod-validates the book's whole downloaded JSON file, which is wasted
  // work to repeat every frame. isBookAvailable() itself is a cheap
  // filesystem check and is not memoized -- see BookDownloadControl.tsx,
  // this screen's own downloaded state can also change without a
  // bookSlug change if the reader deletes the book while this exact
  // chapter is open (an edge case handled by offlineBook simply becoming
  // null on the next chapter switch, not by watching for it live here).
  // A chapter opened directly (What's New, a notification, a site link, a
  // bookmark) may belong to a book that isn't on this device yet: download
  // it here and show the text, rather than send the reader to a Download
  // button (owner direction, 22 December 2026). downloadVersion re-reads
  // the book once that download finishes.
  const [downloadVersion, setDownloadVersion] = useState(0);
  const [downloadFailed, setDownloadFailed] = useState(false);
  const offlineBook = useMemo(() => (isBookAvailable(bookSlug) ? loadOfflineBook(bookSlug) : null), [bookSlug, downloadVersion]);
  useEffect(() => {
    if (offlineBook) return;
    if (downloadFailed) return;
    let cancelled = false;
    downloadBook(bookSlug).then((result) => {
      if (cancelled) return;
      if (result.success) setDownloadVersion((v) => v + 1);
      else setDownloadFailed(true);
    });
    return () => {
      cancelled = true;
    };
  }, [bookSlug, offlineBook, downloadFailed]);
  const foundChapter = offlineBook?.chapters.find((c) => c.slug === chapterSlug) ?? null;
  // Timed release (content-lib/release.ts): a chapter that is not out yet is not shown.
  const pendingPublishAt = foundChapter && !isReleased(foundChapter.publishAt, Date.now()) ? foundChapter.publishAt ?? null : null;
  const loadedChapter = pendingPublishAt ? null : foundChapter;
  const chapter = loadedChapter ? localizeChapter(loadedChapter, language) : null;
  const tint = sectionTint(bookSlug, theme.scheme);
  const adjacentRef = useRef<{ previous: Chapter | null; next: Chapter | null }>({ previous: null, next: null });
  const scrollViewRef = useRef<ComponentRef<typeof ScrollView>>(null);
  function handleScroll(event: NativeSyntheticEvent<NativeScrollEvent>) {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const scrollable = contentSize.height - layoutMeasurement.height;
    const reached = scrollable > 0 ? Math.min(1, Math.max(0, contentOffset.y / scrollable)) : 1;
    setProgress(reached);
    // The furthest point reached, not the current one: scrolling back up
    // to re-read a passage does not un-read the chapter. Held in a ref so
    // it costs no re-render on a handler that fires constantly.
    deepest.current = Math.max(deepest.current, reached);
    if (reached >= CHAPTER_END_THRESHOLD) noteEndReached();
  }

  // Reaching the end of the LAST chapter finishes the book: it leaves
  // Home's "Continue Reading" (content-lib/reading-progress.ts). Same as
  // the website's components/library/BookFinishedTracker.tsx.
  function noteEndReached() {
    if (endReached.current) return;
    endReached.current = true;
    if (!adjacentRef.current.next) markBookFinished(bookSlug, chapterSlug);
  }

  // A chapter short enough to fit on screen is read without any scroll
  // event. Layout and content size can arrive in either order.
  function checkFitsOnScreen() {
    if (viewportHeight.current > 0 && contentHeight.current > 0 && contentHeight.current <= viewportHeight.current + 1) noteEndReached();
  }

  // How far this chapter was read, reported when the reader leaves it:
  // on unmount, and on a switch to another chapter, which replaces the
  // route rather than unmounting. Totals only -- see
  // services/readingPingService.ts.
  useEffect(() => {
    deepest.current = 0;
    endReached.current = false;
    contentHeight.current = 0;
    return () => {
      reportDepth(`/library/${bookSlug}/${chapterSlug}`, deepest.current);
    };
  }, [bookSlug, chapterSlug]);

  function goTo(targetSlug: string, title: string) {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.replace(`/library/${bookSlug}/${targetSlug}` as never);
    AccessibilityInfo.announceForAccessibility(nowReadingAnnouncement(language, title));
  }

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_evt, gesture) => {
        return Math.abs(gesture.dx) > SWIPE_DISTANCE_THRESHOLD && Math.abs(gesture.dx) > Math.abs(gesture.dy) * 2;
      },
      onPanResponderRelease: (_evt, gesture) => {
        const { previous, next } = adjacentRef.current;
        if (gesture.dx < 0 && next) {
          goTo(next.slug, next.title);
        } else if (gesture.dx > 0 && previous) {
          goTo(previous.slug, previous.title);
        }
      },
    })
  ).current;

  useEffect(() => {
    if (loadedChapter) recordChapterView(bookSlug, chapterSlug);
    // Depends on loadedChapter (loader.ts's cached, reference-stable
    // lookup), not the localized `chapter` below -- localizeChapter
    // builds a brand-new object on every render, so using it here would
    // re-fire this effect (and therefore recordChapterView's setState)
    // on every render, an infinite loop caught by React's "Maximum
    // update depth exceeded" the moment something (a scroll, a language
    // switch) re-rendered this screen a couple of times in a row.
    // recordChapterView is stable in shape across renders (see
    // ReadingPositionProvider's useMemo) but intentionally omitted from
    // deps -- including it would re-run this effect on every "Continue
    // Reading" save, which is itself triggered by this same effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookSlug, chapterSlug, loadedChapter]);

  // The saved position can land just after the end was reached (a short
  // chapter on open); markBookFinished is a no-op once marked.
  useEffect(() => {
    if (endReached.current && !adjacentRef.current.next) markBookFinished(bookSlug, chapterSlug);
  }, [markBookFinished, bookSlug, chapterSlug]);

  if (!offlineBook) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Stack.Screen options={{ title: book?.title ?? t("notFoundTitle") }} />
        <View style={styles.notDownloaded}>
          {downloadFailed ? (
            <>
              <Text style={[styles.empty, { color: theme.colors.muted }]}>{t("bookDownloadFailed")}</Text>
              <Pressable
                onPress={() => setDownloadFailed(false)}
                accessibilityRole="button"
                style={[styles.downloadLinkButton, { backgroundColor: theme.colors.accent }]}
              >
                <Text style={styles.downloadLinkButtonText}>{t("bookTryAgain")}</Text>
              </Pressable>
            </>
          ) : (
            <View style={styles.downloadingRow}>
              <ActivityIndicator color={theme.colors.accent} />
              <Text accessibilityLiveRegion="polite" style={[styles.empty, { color: theme.colors.muted }]}>
                {t("bookDownloading")}
              </Text>
            </View>
          )}
        </View>
      </View>
    );
  }

  if (!chapter) {
    return (
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Stack.Screen options={{ title: t("notFoundTitle") }} />
        <Text style={[styles.empty, { color: theme.colors.muted }]}>
          {pendingPublishAt ? chapterOpensLabel(language, pendingPublishAt, offlineBook?.book.kind ?? "book") : t("chapterNotFound")}
        </Text>
      </View>
    );
  }

  const localizedChapters = releasedOnly(offlineBook.chapters, Date.now()).map((c) => localizeChapter(c, language));
  const { previous, next } = findAdjacentChapters(localizedChapters, chapterSlug);
  adjacentRef.current = { previous, next };
  const position = localizedChapters.findIndex((c) => c.slug === chapterSlug);
  const displayBody = chapter.body ? stripLeadingDuplicateTitle(chapter.body, chapter.title) : chapter.body;
  const readingMinutes = displayBody ? estimateReadingMinutes(displayBody) : 0;
  const imagePlacement = placeInlineImages(displayBody ? paragraphsForReading(displayBody) : [], chapter.images, language);
  const resolveImageUri = (uuid: string) => getOfflineBookImageUri(bookSlug, uuid);
  const bookmarked = isBookmarked(bookSlug, chapterSlug);

  return (
    <View style={[styles.screen, { backgroundColor: theme.colors.background }]} {...panResponder.panHandlers}>
      <Stack.Screen
        options={{
          title: chapter.title,
          headerRight: () => (
            <Pressable
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                toggleBookmark(bookSlug, chapterSlug);
              }}
              accessibilityRole="button"
              accessibilityLabel={bookmarked ? t("bookmarkRemove") : t("bookmarkAdd")}
              hitSlop={spacing.sm}
              style={styles.bookmarkButton}
            >
              <Ionicons
                name={bookmarked ? "bookmark" : "bookmark-outline"}
                size={24}
                color={bookmarked ? tint : theme.colors.foreground}
              />
            </Pressable>
          ),
        }}
      />
      <View style={[styles.progressTrack, { backgroundColor: theme.colors.border }]}>
        <View style={[styles.progressFill, { backgroundColor: tint, width: `${progress * 100}%` }]} />
      </View>
      <ScrollView
        key={chapterSlug}
        ref={scrollViewRef}
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        onScroll={handleScroll}
        scrollEventThrottle={32}
        onLayout={(event) => {
          viewportHeight.current = event.nativeEvent.layout.height;
          checkFitsOnScreen();
        }}
        onContentSizeChange={(_width, height) => {
          contentHeight.current = height;
          checkFitsOnScreen();
        }}
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <DraftBadge status={chapter.status} needsReview={chapter.migration.needsReview} />
            {position !== -1 ? (
              <Text style={[styles.position, { color: theme.colors.muted }]}>
                {chapterPositionLabel(language, position + 1, localizedChapters.length, book?.kind ?? "book")}
                {readingMinutes > 0 ? ` · ${minReadLabel(language, readingMinutes)}` : ""}
              </Text>
            ) : null}
          </View>
          {book ? (
            <Text
              style={[styles.bookLabel, { color: theme.colors.muted }]}
              numberOfLines={2}
              accessibilityRole="text"
            >
              {book.title}
              {partLabelFor(book, chapter.slug, chapter.title) ? ` · ${partLabelFor(book, chapter.slug, chapter.title)}` : ""}
            </Text>
          ) : null}
          <Text style={[styles.title, { color: theme.colors.foreground }]}>{chapter.title}</Text>
        </View>

        <ContentImage images={imagePlacement.top} resolveLocalUri={resolveImageUri} />

        {displayBody ? (
          <Section
            text={displayBody}
            renderAfter={(index) => {
              const inline = imagePlacement.after.get(index);
              return inline ? <ContentImage images={inline} resolveLocalUri={resolveImageUri} /> : null;
            }}
          />
        ) : (
          <Text style={[styles.empty, { color: theme.colors.muted }]}>
            {t("noChapterContentYet")}
          </Text>
        )}

        {previous || next ? (
          <View style={styles.pager}>
            {previous ? (
              <Pressable
                onPress={() => goTo(previous.slug, previous.title)}
                accessibilityRole="button"
                accessibilityLabel={`Previous chapter: ${previous.title}`}
                style={[styles.pagerButton, { borderColor: theme.colors.border }]}
              >
                <Text style={[styles.pagerDirection, { color: theme.colors.muted }]}>{t("pagerPrevious")}</Text>
                <Text style={[styles.pagerTitle, { color: theme.colors.accent }]} numberOfLines={3}>
                  {previous.title}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.pagerButton} />
            )}
            {next ? (
              <Pressable
                onPress={() => goTo(next.slug, next.title)}
                accessibilityRole="button"
                accessibilityLabel={`Next chapter: ${next.title}`}
                style={[styles.pagerButton, styles.pagerButtonEnd, { borderColor: theme.colors.border }]}
              >
                <Text style={[styles.pagerDirection, { color: theme.colors.muted }]}>{t("pagerNext")}</Text>
                <Text style={[styles.pagerTitle, { color: theme.colors.accent }]} numberOfLines={3}>
                  {next.title}
                </Text>
              </Pressable>
            ) : (
              <View style={styles.pagerButton} />
            )}
          </View>
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  bookmarkButton: {
    width: layout.minTouchTarget,
    height: layout.minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
  },
  progressTrack: {
    height: 3,
    width: "100%",
  },
  progressFill: {
    height: 3,
  },
  container: {
    flex: 1,
  },
  content: {
    padding: layout.screenPadding,
    paddingBottom: layout.tabBarClearance,
    gap: spacing.xl,
    maxWidth: layout.maxContentWidth,
    alignSelf: "center",
    width: "100%",
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  position: {
    fontSize: typography.eyebrow,
    fontWeight: "600",
    letterSpacing: 0.5,
  },
  bookLabel: {
    fontSize: typography.small,
    fontWeight: "600",
  },
  title: {
    fontSize: typography.title,
    fontWeight: "700",
  },
  empty: {
    fontSize: typography.body,
  },
  notDownloaded: {
    padding: layout.screenPadding,
    gap: spacing.md,
    alignItems: "flex-start",
  },
  downloadingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  downloadLinkButton: {
    minHeight: layout.minTouchTarget,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  downloadLinkButtonText: {
    color: "#fff",
    fontSize: typography.body,
    fontWeight: "700",
  },
  pager: {
    flexDirection: "row",
    gap: spacing.md,
    marginTop: spacing.md,
  },
  pagerButton: {
    flex: 1,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    minHeight: layout.minTouchTarget,
    gap: spacing.xs,
  },
  pagerButtonEnd: {
    alignItems: "flex-end",
  },
  pagerDirection: {
    fontSize: typography.small,
  },
  pagerTitle: {
    fontSize: typography.small,
    fontWeight: "600",
  },
});
