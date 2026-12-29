import { anchorFor } from "../../content-lib/inline-images.ts";

/**
 * A Divya Desam's pictures in the order they appear down its page: the
 * top group first, then the ones inside the Sthala Puranam, following
 * the text (SthalaPuranamWithImages.tsx's buildSegments places them by
 * the same anchor lines), then any with no matching line, which render
 * after the text. This is the order the full-screen viewer swipes
 * through; the record's own order can differ.
 */
export function galleryOrder<
  T extends {
    placement?: string;
    placementAnchor?: string | null;
    placementAnchorTranslations?: Partial<Record<string, string>> | null;
  },
>(images: T[], sthalaPuranam: string | null | undefined, language: string | null): T[] {
  const lines = (sthalaPuranam ?? "").split("\n").map((line) => line.trim());
  const position = (image: T): number => {
    if (image.placement !== "after-sthala-puranam") return -1;
    const anchor = anchorFor(image, language)?.trim();
    const line = anchor ? lines.indexOf(anchor) : -1;
    return line === -1 ? lines.length : line;
  };
  return [...images].sort((a, b) => position(a) - position(b));
}
