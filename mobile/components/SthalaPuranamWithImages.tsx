import { useState, type ReactElement } from "react";
import { anchorFor, captionFor } from "../../content-lib/inline-images.ts";
import { StyleSheet, Text, View } from "react-native";
import type { MobileImageEntry } from "../../content-lib/mobile-content.ts";
import { imagesByUuid } from "../content-lib/image-manifest.generated.ts";
import { radius, spacing, typography, useTheme } from "../theme";
import { useReadingPreferences } from "../preferences-context.ts";
import { useLanguage } from "../language-context.ts";
import { readingFont } from "../reading-font.ts";
import { translateUi } from "../ui-strings.ts";
import { FadeInImage, IMAGE_SIZE } from "./ContentImage";
import { ImageViewerModal, type ViewerImage } from "./ImageViewerModal";
import {
  extractSpecialNote,
  isListItemLine,
  looksLikeSubheading,
  specialNoteListItemSpan,
  splitIntoReadableParagraphs,
} from "../../content-lib/text-format.ts";

/**
 * Mobile counterpart of components/divya-desams/SthalaPuranamWithImages.tsx
 * (web) -- see that file's doc comment for the full "why". Same
 * algorithm: split Sthala Puranam into `\n{2,}`-separated paragraphs
 * (matching Section's existing rendering), then within each paragraph
 * look for a single-`\n`-separated LINE that exactly matches an image's
 * `placementAnchor` (a real line copied verbatim from this same text),
 * inserting that image immediately after it. Images with no anchor (or
 * an anchor not present on this record) render as a trailing group
 * after the whole text, identical to the pre-existing "after Sthala
 * Puranam" behavior.
 *
 * Paragraph styling now matches Section.tsx exactly: the serif reading
 * font (readingFontFamily) and looksLikeSubheading()-driven bold were
 * both missing here, so every record with an after-Sthala-Puranam image
 * (17 records) silently rendered in the wrong typeface with no
 * subheading emphasis at all, purely because it took this rendering
 * path instead of Section.
 */

interface ResolvedImage {
  image: MobileImageEntry;
  asset: number;
}

interface Segment {
  key: string;
  text?: string;
  images?: ResolvedImage[];
}

function buildSegments(text: string, images: ResolvedImage[], language: string | null): Segment[] {
  const paragraphs = text.split(/\n{2,}/);
  const segments: Segment[] = [];
  const usedAssetIds = new Set<string>();

  paragraphs.forEach((paragraph, pIdx) => {
    const lines = paragraph.split("\n");
    let bufferStart = 0;
    lines.forEach((line, lIdx) => {
      const trimmed = line.trim();
      const matched = images.filter(
        ({ image }) => anchorFor(image, language)?.trim() === trimmed && !usedAssetIds.has(image.assetId)
      );
      if (matched.length === 0) return;

      const chunk = lines.slice(bufferStart, lIdx + 1).join("\n");
      segments.push({ key: `p${pIdx}-t${bufferStart}`, text: chunk });
      segments.push({ key: `p${pIdx}-img${lIdx}`, images: matched });
      matched.forEach(({ image }) => usedAssetIds.add(image.assetId));
      bufferStart = lIdx + 1;
    });
    if (bufferStart < lines.length) {
      segments.push({ key: `p${pIdx}-tail`, text: lines.slice(bufferStart).join("\n") });
    }
  });

  const trailing = images.filter(({ image }) => !usedAssetIds.has(image.assetId));
  if (trailing.length > 0) {
    segments.push({ key: "trailing", images: trailing });
  }
  return segments;
}

export function SthalaPuranamWithImages({
  text,
  images,
  gallery,
}: {
  text: string;
  images: MobileImageEntry[];
  /** All of the page's pictures, to swipe between in the full-screen viewer. */
  gallery: ViewerImage[];
}) {
  const theme = useTheme();
  const { preferences } = useReadingPreferences();
  const { language } = useLanguage();
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);

  const resolved = images.flatMap((image) => {
    const asset = imagesByUuid[image.sourceAssetUuid.toLowerCase()];
    return asset !== undefined ? [{ image, asset }] : [];
  });

  const segments = buildSegments(text, resolved, language);

  // Whether the special note being rendered runs past the end of the
  // CURRENT segment's own paragraphs, into whatever text segment comes
  // after the next image segment -- real, reported case: tirukkurugur's
  // Nam Āzhwār note has the Divine Tamarind Tree photo's placementAnchor
  // landing mid-note, so buildSegments() (which inserts an image the
  // moment it finds a matching anchor LINE) splits one continuous note
  // into "...up to the anchor line" and "everything after it" as two
  // separate segments. specialNoteListItemSpan() already always
  // consumes a note to the end of whatever paragraph array it's given
  // (see its own doc comment) -- the one thing it cannot do is see past
  // its own segment's boundary. This flag is that: true whenever the
  // note just rendered consumed its segment's last paragraph, so the
  // very next TEXT segment (after any intervening image segment) should
  // keep rendering as the same callout instead of starting fresh at
  // isListItemLine()/extractSpecialNote() from scratch, which would
  // otherwise see a paragraph with no leading "*" and treat it -- and
  // the rest of that whole segment, since a note is never followed by
  // unrelated content in a shared block -- as ordinary plain paragraphs.
  let carryingNote = false;

  return (
    <View style={styles.section} accessible={false}>
      <Text style={[styles.heading, { color: theme.colors.foreground }]} accessibilityRole="header">
        {translateUi("sthalaPuranamHeading", language)}
      </Text>
      {segments.flatMap((segment) => {
        if (segment.text === undefined) {
          return [
            <View key={segment.key} style={styles.row}>
              {(segment.images ?? []).map(({ image, asset }) => (
                <FadeInImage
                  key={image.assetId}
                  asset={asset}
                  label={image.alt}
                  caption={captionFor(image, language)}
                  width={IMAGE_SIZE}
                  onPress={() => setViewerIndex(gallery.findIndex(({ id }) => id === image.assetId))}
                />
              ))}
            </View>,
          ];
        }

        const segmentParagraphs = splitIntoReadableParagraphs(segment.text);
        const nodes: ReactElement[] = [];
        for (let i = 0; i < segmentParagraphs.length; i++) {
          const paragraph = segmentParagraphs[i];
          const specialNote = extractSpecialNote(paragraph);
          const isContinuation = specialNote === null && i === 0 && carryingNote;
          if (specialNote !== null || isContinuation) {
            // See specialNoteListItemSpan()'s doc comment -- any list
            // items immediately following the note belong inside the
            // same callout, not as disconnected plain paragraphs after it.
            const span = specialNoteListItemSpan(segmentParagraphs, i);
            const items = segmentParagraphs.slice(i + 1, i + 1 + span);
            nodes.push(
              <View
                key={`${segment.key}-${i}`}
                style={[styles.specialNote, { borderColor: theme.colors.border, backgroundColor: theme.colors.surfaceAlt }]}
              >
                {!isContinuation && (
                  <Text style={[styles.specialNoteLabel, { color: theme.colors.accent }]}>
                    {translateUi("specialNoteLabel", language)}
                  </Text>
                )}
                {[specialNote ?? paragraph, ...items].map((line, lineIndex) => (
                  <Text
                    key={lineIndex}
                    style={[
                      styles.paragraph,
                      lineIndex > 0 && styles.specialNoteListItem,
                      {
                        color: theme.colors.foreground,
                        ...readingFont(language),
                        fontSize: typography.body * preferences.fontScale,
                        lineHeight: typography.body * preferences.fontScale * typography.readingLineHeight,
                      },
                    ]}
                  >
                    {line}
                  </Text>
                ))}
              </View>
            );
            i += span;
            carryingNote = true;
            continue;
          }
          carryingNote = false;
          nodes.push(
            <Text
              key={`${segment.key}-${i}`}
              style={[
                styles.paragraph,
                looksLikeSubheading(paragraph) && !isListItemLine(paragraph) && styles.subheading,
                {
                  color: theme.colors.foreground,
                  ...readingFont(language, looksLikeSubheading(paragraph) && !isListItemLine(paragraph)),
                  fontSize: typography.body * preferences.fontScale,
                  lineHeight: typography.body * preferences.fontScale * typography.readingLineHeight,
                },
              ]}
            >
              {paragraph}
            </Text>
          );
        }
        return nodes;
      })}

      <ImageViewerModal
        images={viewerIndex !== null ? gallery : null}
        initialIndex={viewerIndex ?? 0}
        onClose={() => setViewerIndex(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    // Matches Section.tsx's same bump -- see that file for why.
    gap: spacing.md,
  },
  heading: {
    fontSize: typography.heading,
    fontWeight: "600",
  },
  paragraph: {
    fontSize: typography.body,
    lineHeight: typography.body * typography.readingLineHeight,
  },
  /** See looksLikeSubheading() in content-lib/text-format.ts for what qualifies and why. */
  subheading: {
    fontWeight: "700",
    marginTop: spacing.sm,
  },
  /** See extractSpecialNote() in content-lib/text-format.ts for what qualifies and why. */
  specialNote: {
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.md,
    padding: spacing.md,
    marginTop: spacing.xs,
  },
  specialNoteLabel: {
    fontSize: typography.small,
    fontWeight: "600",
    marginBottom: spacing.xs,
  },
  specialNoteListItem: {
    marginTop: spacing.xs,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
});
