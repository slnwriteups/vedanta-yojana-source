import { useRef, useState } from "react";
import { Animated, Pressable, StyleSheet, Text, View, type DimensionValue } from "react-native";
import { captionFor } from "../../content-lib/inline-images.ts";
import type { MobileImageEntry } from "../../content-lib/mobile-content.ts";
import { imagesByUuid } from "../content-lib/image-manifest.generated.ts";
import { spacing, typography, useTheme } from "../theme";
import { useLanguage } from "../language-context.ts";
import { translateUi } from "../ui-strings.ts";
import { ImageViewerModal, type ViewerImage } from "./ImageViewerModal";

/**
 * Phase 6B/6C -- resolves images[] the same way the web app's
 * components/shared/RecordImages.tsx does: `sourceAssetUuid` to a real
 * local asset, silently dropping any image with no matching file. Phase
 * 6C additions: a fixed square aspect ratio with a themed placeholder
 * background (so the layout doesn't jump while a large image decodes), a
 * fade-in on load (Animated, built into react-native -- no new
 * dependency), and a tap target that opens ImageViewerModal for a
 * full-screen view. Every migrated image still has alt: null (no
 * accessibilityLabel is fabricated when absent).
 *
 * UI/UX pass: dropped the literal "Images" heading -- it rendered at
 * the exact same weight as real section headings ("Temple Information",
 * "Sthala Puranam"), implying equal informational content where there
 * was none; a gallery of real photos doesn't need a label saying
 * "Images" any more than body text needs one saying "Text".
 *
 * Book-bundle-removal update: `asset` now also accepts `{ uri: string }`
 * -- a downloaded book chapter's images live in app-private storage as
 * local files, not Metro-bundled requires, so they resolve to a
 * `file://` URI (bookOfflineService.ts's getOfflineBookImageUri())
 * rather than a numeric asset id. Divya Desam images are completely
 * unaffected: they still resolve through the same imagesByUuid Metro
 * lookup as before, and this widened type accepts both without any
 * caller needing to change.
 */
export type ImageAsset = number | { uri: string };

/** A Divya Desam's pictures, resolved for the full-screen viewer; one with no matching file is dropped, as in the page itself. */
export function toViewerImages(images: MobileImageEntry[], language: string | null): ViewerImage[] {
  return images.flatMap((image) => {
    const asset = imagesByUuid[image.sourceAssetUuid.toLowerCase()];
    return asset !== undefined ? [{ id: image.assetId, asset, caption: captionFor(image, language), label: image.alt }] : [];
  });
}

export function FadeInImage({
  asset,
  label,
  caption = null,
  width,
  aspectRatio = 1,
  fill = false,
  onPress,
}: {
  asset: ImageAsset;
  label: string | null;
  /** What the picture shows, printed under it. */
  caption?: string | null;
  width: DimensionValue;
  aspectRatio?: number;
  /** Fill the frame ("cover") instead of showing the whole image ("contain"). */
  fill?: boolean;
  onPress: () => void;
}) {
  const theme = useTheme();
  const { language } = useLanguage();
  const opacity = useRef(new Animated.Value(0)).current;

  return (
    <View style={{ width }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="imagebutton"
        accessibilityLabel={caption ?? label ?? translateUi("viewImageFullScreen", language)}
        style={[styles.thumbWrap, { aspectRatio, backgroundColor: theme.colors.border }]}
      >
        <Animated.Image
          source={asset}
          accessibilityLabel={label ?? undefined}
          style={[styles.thumb, { opacity, borderRadius: theme.scheme === "dark" ? 10 : 10 }]}
          resizeMode={fill ? "cover" : "contain"}
          onLoad={() => {
            Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
          }}
        />
      </Pressable>
      {/* Hidden from screen readers: the picture button above already reads it out. */}
      {caption ? (
        <Text
          style={[styles.caption, { color: theme.colors.muted }]}
          accessibilityElementsHidden
          importantForAccessibility="no"
        >
          {caption}
        </Text>
      ) : null}
    </View>
  );
}

export function ContentImage({
  images,
  resolveLocalUri,
  gallery,
  feature = false,
}: {
  images: MobileImageEntry[];
  /** When set, resolves each image's local file:// URI (a downloaded book's chapter images) instead of the default Metro imagesByUuid lookup (Divya Desam images). Unset for every existing caller -- behavior there is completely unchanged. */
  resolveLocalUri?: (sourceAssetUuid: string) => string | null;
  /** All of the page's pictures, to swipe between in the full-screen viewer. Unset: the viewer shows only the tapped picture. */
  gallery?: ViewerImage[];
  /**
   * Lead with the first image large (a record's top images, same as the
   * website): one image across the full width at 4:3; two side by side at
   * 4:3; three or more with the first across the full width and the rest
   * two to a row, square -- all filling their frames.
   */
  feature?: boolean;
}) {
  const { language } = useLanguage();
  const [viewer, setViewer] = useState<{ images: ViewerImage[]; index: number } | null>(null);

  const resolved = images.flatMap((image) => {
    const asset: ImageAsset | undefined = resolveLocalUri
      ? (() => {
          const uri = resolveLocalUri(image.sourceAssetUuid);
          return uri ? { uri } : undefined;
        })()
      : imagesByUuid[image.sourceAssetUuid.toLowerCase()];
    return asset !== undefined ? [{ image, asset }] : [];
  });

  if (resolved.length === 0) return null;

  return (
    <View style={styles.section}>
      <View style={styles.row}>
        {resolved.map(({ image, asset }, index) => (
          <FadeInImage
            key={image.assetId}
            asset={asset}
            label={image.alt}
            caption={captionFor(image, language)}
            {...(feature
              ? { ...(resolved.length === 2 ? FEATURE_PAIR : index === 0 ? FEATURE_LEAD : FEATURE_REST), fill: true }
              : { width: IMAGE_SIZE })}
            onPress={() =>
              setViewer(
                gallery
                  ? { images: gallery, index: gallery.findIndex(({ id }) => id === image.assetId) }
                  : { images: [{ id: image.assetId, asset, caption: captionFor(image, language), label: image.alt }], index: 0 }
              )
            }
          />
        ))}
      </View>

      <ImageViewerModal
        images={viewer?.images ?? null}
        initialIndex={viewer?.index ?? 0}
        onClose={() => setViewer(null)}
      />
    </View>
  );
}

export const IMAGE_SIZE = 140;

const FEATURE_LEAD = { width: "100%", aspectRatio: 4 / 3 } as const;
const FEATURE_REST = { width: "48.5%", aspectRatio: 1 } as const;
const FEATURE_PAIR = { width: "48.5%", aspectRatio: 4 / 3 } as const;

const styles = StyleSheet.create({
  section: {
    gap: 8,
  },
  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  caption: {
    marginTop: spacing.xs,
    fontSize: typography.small,
    textAlign: "center",
  },
  thumbWrap: {
    width: "100%",
    borderRadius: 10,
    overflow: "hidden",
  },
  thumb: {
    width: "100%",
    height: "100%",
  },
});
