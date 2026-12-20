import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { inflateSync } from "node:zlib";

function validatePng(bytes: Buffer): void {
  assert.deepEqual(bytes.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const data: Buffer[] = [];
  let ended = false;
  let offset = 8;
  while (offset < bytes.length) {
    assert.ok(offset + 12 <= bytes.length, "truncated PNG chunk header");
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString("ascii", offset + 4, offset + 8);
    assert.ok(offset + length + 12 <= bytes.length, `truncated ${type} chunk`);
    if (type === "IHDR") {
      assert.equal(bytes.readUInt32BE(offset + 8), 1080);
      assert.equal(bytes.readUInt32BE(offset + 12), 1350);
    }
    if (type === "IDAT") data.push(bytes.subarray(offset + 8, offset + 8 + length));
    offset += length + 12;
    if (type === "IEND") {
      assert.equal(length, 0);
      ended = true;
      break;
    }
  }
  assert.ok(ended, "PNG is missing its final IEND chunk");
  assert.equal(offset, bytes.length);
  assert.ok(data.length > 0);
  assert.ok(inflateSync(Buffer.concat(data)).length > 0, "PNG image data is incomplete");
}

for (const file of ["image.png", "image-kn.png"]) {
  test(`Gītā Jayantī ${file} is a complete 1080×1350 PNG`, () => {
    const bytes = fs.readFileSync(new URL(`../../docs/social/gita-jayanti-2026/${file}`, import.meta.url));
    validatePng(bytes);
    // The original upload silently lost the end of each image. A partial
    // transfer must fail validation instead of displaying a black lower half.
    assert.throws(() => validatePng(bytes.subarray(0, Math.floor(bytes.length / 2))), /truncated|missing/);
  });
}
