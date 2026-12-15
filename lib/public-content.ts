import type { Book, Chapter, DivyaDesam, ImageEntry, Knowledge } from "@/content-lib/schemas";

/**
 * The public rendering boundary.
 *
 * A loaded content record (DivyaDesam/Chapter/Knowledge/Book) carries
 * migration/provenance metadata -- `migration.sourcePageId`,
 * `migration.extractionConfidence`, and each image's `sourceAssetUuid`/
 * `sourceOriginalName` -- that exists for traceability back to
 * content-extraction/, not for the public website. Every page currently
 * passes the *whole* loaded record as a prop into a Client Component
 * (for language-toggle localization, see content-lib/i18n.ts), and
 * Next.js serializes whatever crosses that boundary into the page's RSC
 * payload -- present in "View Source"/devtools even though no component
 * renders it.
 *
 * These functions produce a narrower "public" object -- same shape,
 * internal-only fields removed -- to pass across that boundary instead.
 * The source-of-truth files under content/ are never touched; this is a
 * read-only projection applied at render time, the same pattern
 * content-lib/search/corpus.ts already uses for the search index (which
 * is why that index was never part of this exposure).
 *
 * `status` and `migration.needsReview` are deliberately KEPT: DraftBadge
 * (components/shared/DraftBadge.tsx) is a real, intentional public-facing
 * indicator built on exactly those two fields, and corpus.ts already
 * treats them as the public subset of `migration`. Only `sourcePageId`
 * and `extractionConfidence` -- never surfaced by design, per DraftBadge's
 * own doc comment -- are dropped.
 */

export type PublicImageEntry = Omit<ImageEntry, "sourceAssetUuid" | "sourceOriginalName">;

export function toPublicImage(image: ImageEntry): PublicImageEntry {
  const { sourceAssetUuid: _sourceAssetUuid, sourceOriginalName: _sourceOriginalName, ...publicImage } = image;
  return publicImage;
}

interface PublicMigration {
  needsReview: boolean;
}

function toPublicMigration(migration: { needsReview: boolean }): PublicMigration {
  return { needsReview: migration.needsReview };
}

export type PublicDivyaDesam = Omit<DivyaDesam, "migration" | "images"> & {
  migration: PublicMigration;
  images: PublicImageEntry[];
};

export function toPublicDivyaDesam(record: DivyaDesam): PublicDivyaDesam {
  return {
    ...record,
    migration: toPublicMigration(record.migration),
    images: record.images.map(toPublicImage),
  };
}

export type PublicChapter = Omit<Chapter, "migration" | "images"> & {
  migration: PublicMigration;
  images: PublicImageEntry[];
};

export function toPublicChapter(record: Chapter): PublicChapter {
  return {
    ...record,
    migration: toPublicMigration(record.migration),
    images: record.images.map(toPublicImage),
  };
}

export type PublicKnowledge = Omit<Knowledge, "migration" | "images"> & {
  migration: PublicMigration;
  images: PublicImageEntry[];
};

export function toPublicKnowledge(record: Knowledge): PublicKnowledge {
  return {
    ...record,
    migration: toPublicMigration(record.migration),
    images: record.images.map(toPublicImage),
  };
}

export type PublicBook = Omit<Book, "migration" | "coverImage"> & {
  migration: PublicMigration;
  coverImage: PublicImageEntry | null | undefined;
};

export function toPublicBook(record: Book): PublicBook {
  return {
    ...record,
    migration: toPublicMigration(record.migration),
    coverImage: record.coverImage ? toPublicImage(record.coverImage) : record.coverImage,
  };
}

/**
 * A Divya Desam as one row of the index needs it: name, number-related
 * slug, region, status and temple-information line, in every language
 * -- without the long-form sthala puranam/pasuram prose (in every
 * language), shrines, images, resources or related links, none of which
 * an index row (or the Home spotlight card) renders. Same reason as the Home page's chapter
 * summaries (lib/resolve-last-read.ts): Client Component props are
 * serialized into the page, and passing all 107 whole records made
 * /divya-desams/ a ~3 MB download.
 */
export function toDivyaDesamIndexRecord(record: DivyaDesam): PublicDivyaDesam {
  const { sthalaPuranam: _sthalaPuranam, azhwarPasuram: _azhwarPasuram, translations, ...rest } = toPublicDivyaDesam(record);
  const slimTranslations: NonNullable<DivyaDesam["translations"]> = {};
  for (const language of Object.keys(translations ?? {}) as (keyof typeof slimTranslations)[]) {
    const t = translations?.[language];
    if (!t) continue;
    slimTranslations[language] = {
      ...(t.displayName ? { displayName: t.displayName } : {}),
      ...(t.templeInformation ? { templeInformation: t.templeInformation } : {}),
    };
  }
  return {
    ...rest,
    shrines: [],
    images: [],
    resources: [],
    relatedContent: [],
    ...(translations ? { translations: slimTranslations } : {}),
  };
}

/**
 * One row of a book's chapter list: title (per language), slug and the
 * DraftBadge fields. Not the chapter body -- every row is a Client
 * Component prop, and full bodies in every language made a long book's
 * page several megabytes (Sri Rama Charithram: 6.5 MB) just to list
 * titles. scripts/seo-audit.ts's page-weight check is what caught it.
 */
export type PublicChapterListEntry = Pick<PublicChapter, "slug" | "title" | "status" | "migration" | "publishAt"> & {
  translations?: Partial<Record<keyof NonNullable<Chapter["translations"]>, { title?: string }>>;
};

export function toChapterListEntry(record: Chapter): PublicChapterListEntry {
  const translations: NonNullable<PublicChapterListEntry["translations"]> = {};
  for (const language of Object.keys(record.translations ?? {}) as (keyof typeof translations)[]) {
    const title = record.translations?.[language]?.title;
    if (title) translations[language] = { title };
  }
  return {
    slug: record.slug,
    title: record.title,
    status: record.status,
    ...(record.publishAt ? { publishAt: record.publishAt } : {}),
    migration: toPublicMigration(record.migration),
    ...(Object.keys(translations).length > 0 ? { translations } : {}),
  };
}
