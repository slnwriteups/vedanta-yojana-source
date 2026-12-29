import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { captionFor } from "../../content-lib/inline-images.ts";
import { DivyaDesamSchema } from "../../content-lib/schemas/index.ts";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../content/divya-desams");

test("every Divya Desam picture has a caption in English and all four translations", () => {
  for (const file of fs.readdirSync(DIR).filter((name) => name.endsWith(".json"))) {
    const record = DivyaDesamSchema.parse(JSON.parse(fs.readFileSync(path.join(DIR, file), "utf8")));
    for (const image of record.images) {
      assert.ok(image.caption, `${image.assetId}: no caption`);
      for (const lang of ["ta", "kn", "hi", "te"] as const)
        assert.ok(image.captionTranslations?.[lang], `${image.assetId}: no ${lang} caption`);
    }
  }
});

test("captionFor: the reader's language, then English, then nothing", () => {
  const image = { caption: "Chakra", captionTranslations: { hi: "\u091a\u0915\u094d\u0930" } };
  assert.equal(captionFor(image, "hi"), "\u091a\u0915\u094d\u0930");
  assert.equal(captionFor(image, "ta"), "Chakra");
  assert.equal(captionFor(image, null), "Chakra");
  assert.equal(captionFor({}, "ta"), null);
});
