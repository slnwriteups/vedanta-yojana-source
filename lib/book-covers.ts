/**
 * Web port of mobile/book-covers.ts. Static book-cover artwork, keyed by
 * book slug -- only a handful of Library entries have real cover art, so a plain
 * hand-written map is simpler than a generated manifest. A book with no
 * entry here falls back to BookCard's no-cover rendering -- never a
 * fabricated cover. Source jpgs copied verbatim from
 * mobile/assets/book-covers/ into public/book-covers/; mobile's
 * require()-based numeric asset ids become plain BASE_PATH-prefixed
 * string paths here, following the same manual-prefixing convention as
 * lib/image-file.ts's resolveImageHref (a raw <img src> is never
 * rewritten by Next.js itself).
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const bookCovers: Record<string, string> = {
  "sri-rama-charithram": `${BASE_PATH}/book-covers/sri-rama-charithram.jpg`,
  jaya: `${BASE_PATH}/book-covers/jaya.jpg`,
  "srimad-bhagavata-kathasagaram": `${BASE_PATH}/book-covers/srimad-bhagavata-kathasagaram.jpg`,
  "a-brief-insight-to-visishtadvaita-philosophy": `${BASE_PATH}/book-covers/a-brief-insight-to-visishtadvaita-philosophy.jpg`,
  "azhwar-vaibhavam": `${BASE_PATH}/book-covers/azhwar-vaibhavam.jpg`,
  "nityasuri-vaibhavam": `${BASE_PATH}/book-covers/nityasuri-vaibhavam.jpg`,
  "temples-and-festivals": `${BASE_PATH}/book-covers/temples-and-festivals.jpg`,
  "sri-vishnu-sahasranaama-anubhavam": `${BASE_PATH}/book-covers/sri-vishnu-sahasranaama-anubhavam.jpg`,
  "margazhi-thingalil-tiruppavai": `${BASE_PATH}/book-covers/margazhi-thingalil-tiruppavai.jpg`,
  "srimad-bhagavad-gita": `${BASE_PATH}/book-covers/srimad-bhagavad-gita.jpg`,
};

export function bookCoverAsset(slug: string): string | null {
  return bookCovers[slug] ?? null;
}
