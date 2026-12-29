import test from "node:test";
import assert from "node:assert/strict";
import { galleryOrder } from "../components/gallery-order.ts";

const top = (id: string) => ({ id });
const after = (id: string, placementAnchor?: string) => ({ id, placement: "after-sthala-puranam", placementAnchor });
const ids = (images: { id: string }[]) => images.map((image) => image.id);

const text = "First line.\nSecond line.\n\nThird line.";

test("Gallery order: the top pictures come first, even when listed last in the record", () => {
  assert.deepEqual(ids(galleryOrder([top("a"), after("b"), top("c")], text, null)), ["a", "c", "b"]);
});

test("Gallery order: pictures inside the Sthala Puranam follow the text, unplaced ones come last", () => {
  const images = [after("none"), after("third", "Third line."), after("lost", "Not in the text."), after("first", "First line.")];
  assert.deepEqual(ids(galleryOrder(images, text, null)), ["first", "third", "none", "lost"]);
});

test("Gallery order: a translation uses its own anchors", () => {
  const images = [
    { ...after("b", "Second line."), placementAnchorTranslations: { ta: "\u0b87\u0bb0\u0ba3\u0bcd\u0b9f\u0bc1" } },
    { ...after("a", "First line."), placementAnchorTranslations: { ta: "\u0b92\u0ba9\u0bcd\u0bb1\u0bc1" } },
  ];
  assert.deepEqual(ids(galleryOrder(images, "\u0b92\u0ba9\u0bcd\u0bb1\u0bc1\n\u0b87\u0bb0\u0ba3\u0bcd\u0b9f\u0bc1", "ta")), ["a", "b"]);
});
