/**
 * Presentation-only long-paragraph splitting, shared by web
 * (components/shared/LongFormSection.tsx) and mobile
 * (mobile/components/Section.tsx). Several source paragraphs (an entire
 * Sthala Puranam narrative episode, e.g.) arrive as one multi-thousand-
 * character block with no internal blank-line break at all -- reported
 * as reading like a dense wall of text ("looks like Wikipedia").
 *
 * This NEVER touches the stored content: `splitIntoReadableParagraphs`
 * is a pure function that decides where the RENDERER inserts an extra
 * paragraph break, always at an existing sentence boundary already
 * present in the text -- concatenating its output with single spaces
 * reconstructs the original paragraph exactly (modulo the run of
 * whitespace the original sentence-boundary already had). It is never
 * used to summarize, reword, or truncate anything, and a paragraph that
 * already reads comfortably (at or under the target length) is returned
 * completely untouched, as a single-element array.
 *
 * A single `\n` is just as much an author-authored break as a blank
 * line: much of the corpus stores one paragraph (or list item) per
 * line rather than separating paragraphs with a blank line, so
 * `paragraphsForReading` treats every run of one or more newlines as a
 * real paragraph break. Earlier this only honored `\n{2,}`, so a block
 * whose internal breaks were single `\n` was handled as one giant
 * paragraph and, once over the length target, resplit at sentence
 * boundaries and rejoined with a plain space -- silently erasing the
 * original line breaks (visible e.g. in an "(i)/(ii)/(iii)" list that
 * collapsed onto one run-on line).
 */

/**
 * Sentence-terminal punctuation, Latin and Devanagari both -- the
 * corpus's own Sanskrit/Hindi shloka passages (srimad-bhagavatham,
 * conclusion) end sentences with "।" (danda) or "॥" (double danda), not
 * ".", so a Latin-only boundary would leave those paragraphs unsplit.
 */
const SENTENCE_BOUNDARY = /(?<=[.!?।॥])\s+(?=\S)/g;

/** Below this length, a paragraph already reads fine -- split it and it looks choppy instead of readable. */
const DEFAULT_TARGET_LENGTH = 550;

/**
 * Greedily groups consecutive sentences from `paragraph` into chunks no
 * longer than `targetLength` where possible. A single sentence longer
 * than `targetLength` on its own is still returned whole -- this only
 * ever adds break points at existing sentence boundaries, never inside
 * one.
 */
export function splitIntoReadableParagraphs(
  paragraph: string,
  targetLength: number = DEFAULT_TARGET_LENGTH
): string[] {
  const trimmed = paragraph.trim();
  if (trimmed.length <= targetLength) return [trimmed];

  const sentences = trimmed.split(SENTENCE_BOUNDARY).filter((s) => s.length > 0);
  if (sentences.length <= 1) return [trimmed];

  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if (current && current.length + 1 + sentence.length > targetLength) {
      chunks.push(current);
      current = sentence;
    } else {
      current = current ? `${current} ${sentence}` : sentence;
    }
  }
  if (current) chunks.push(current);

  return chunks;
}

/**
 * Splits `text` on its own existing newline paragraph breaks first --
 * a single `\n` and a blank line are both real, source-authored
 * structure and are honored equally -- then applies
 * splitIntoReadableParagraphs to any resulting block that's still too
 * long to read comfortably as one paragraph.
 */
export function paragraphsForReading(text: string, targetLength: number = DEFAULT_TARGET_LENGTH): string[] {
  return text
    .split(/\n+/)
    .map((block) => block.trim())
    .filter((block) => block.length > 0)
    .flatMap((block) => splitIntoReadableParagraphs(block, targetLength));
}

/**
 * Reported directly from device testing: a chapter body's own internal
 * sub-headings (e.g. artha-panchakam's "Meaning:", "The Moksha Virodhi",
 * "Bhakti and Prapatti Upayam"; JAYA's embedded "PART IV: ..." section
 * markers) render as plain paragraphs, visually identical to the
 * surrounding prose -- no bold, no break, reading as one continuous
 * block with no structure at all. The content model has no dedicated
 * "this line is a heading" field (chapter `body` is a single free-form
 * string -- see content-lib/schemas/chapter.ts), so this infers it
 * presentationally from the same kind of existing, source-authored
 * signal `paragraphsForReading` already relies on: a paragraph is
 * treated as a sub-heading candidate when it is short AND does not end
 * in the sentence-terminal punctuation (Latin or Devanagari) that
 * essentially every real flowing sentence in this corpus ends with --
 * including ";", this corpus's IAST rendering of the Devanagari single
 * danda (।) that closes the first half of a two-line verse.
 * Verified directly against real content before shipping (artha-
 * panchakam, stages-of-bhakti-yoga, several JAYA chapters): every
 * genuine heading/section-label line in those samples was correctly
 * caught, with zero missed headings. The heuristic also catches some
 * short verse/list-item lines that are not, strictly, headings (a
 * pasuram line, a "1) Hayagreeva Stotram" list entry) -- accepted
 * deliberately, since misclassifying one of those only means it reads
 * slightly emphasized rather than plain, never something confusing or
 * wrong, and across a 265-file sample this fires on about a quarter of
 * all paragraph blocks, which matches how much of this corpus is
 * genuinely structured with named subsections rather than flowing
 * narrative prose. This NEVER changes, reorders, or removes any text --
 * exactly like splitIntoReadableParagraphs above, it only tells a
 * renderer which existing block to draw with emphasis.
 */
const TERMINAL_PUNCTUATION = /[.!?।॥,;]['")]?\s*$/;
const MAX_SUBHEADING_LENGTH = 70;

export function looksLikeSubheading(paragraph: string): boolean {
  const trimmed = paragraph.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_SUBHEADING_LENGTH) return false;
  return !TERMINAL_PUNCTUATION.test(trimmed);
}

export interface NamedSection {
  label: string;
  /** This section heading's position in paragraphsForReading(text)'s own output. */
  paragraphIndex: number;
}

const DEVANAGARI_SCRIPT = /[ऀ-ॿ]/;

/**
 * True when `paragraphs[index]` is a line of a quoted verse's IAST
 * transliteration half -- a Devanagari couplet, blank line, then its
 * IAST-transliteration couplet (e.g. JAYA's Bhagavad Gita shlokas, the
 * three charama shlokas). Both lines of the transliteration pass
 * looksLikeSubheading() by accident: short, no terminal punctuation (the
 * transliteration convention drops the daṇḍa) -- this is NOT what makes
 * them worth calling out here, since findNamedSections() below still
 * needs to know they're not a genuine heading regardless. Detected
 * structurally: if the paragraph TWO positions back contains Devanagari
 * script, this one is part of that same verse block -- Devanagari
 * appears nowhere else in the corpus today. Exported so isVerseLine()
 * below (and findNamedSections()) can both build on the same detection.
 */
export function isVerseTransliterationLine(paragraphs: string[], index: number): boolean {
  if (index < 2) return false;
  // In Hindi text Devanagari is the prose script too, so "Devanagari two
  // paragraphs back" says nothing: it must be a verse line, and the line
  // itself must not be Devanagari (a Hindi line is prose or its own verse).
  if (devanagariIsProse(paragraphs)) {
    return !DEVANAGARI_SCRIPT.test(paragraphs[index]) && isDevanagariVerseLine(paragraphs, index - 2);
  }
  return DEVANAGARI_SCRIPT.test(paragraphs[index - 2]);
}

/** A verse's closing line: "॥" or "||", optionally numbered ("॥ १ ॥", "|| 1 ||"). */
const DEVANAGARI_VERSE_CLOSE = /(॥|\|\|)(\s*[\d०-९.]+\s*(॥|\|\|))?\s*$/;
/** Prose punctuation a verse line never ends with. */
const PROSE_LINE_END = /[:.,?!;"'”’)\]]\s*$/;
const MAX_DEVANAGARI_VERSE_LINE_LENGTH = 110;

const devanagariProseCache = new WeakMap<string[], boolean>();

/**
 * True when Devanagari is this text's prose script (a Hindi body), not just
 * the script of the shlokas quoted in it. Most paragraphs then contain
 * Devanagari. Reported from review: the plain "contains Devanagari" verse
 * test made every paragraph of every Hindi text bold.
 */
export function devanagariIsProse(paragraphs: string[]): boolean {
  const cached = devanagariProseCache.get(paragraphs);
  if (cached !== undefined) return cached;
  const withDevanagari = paragraphs.filter((p) => DEVANAGARI_SCRIPT.test(p)).length;
  const result = paragraphs.length > 0 && withDevanagari * 2 > paragraphs.length;
  devanagariProseCache.set(paragraphs, result);
  return result;
}

function couldBeDevanagariVerseLine(paragraph: string | undefined): boolean {
  if (paragraph === undefined) return false;
  const trimmed = paragraph.trim();
  return (
    DEVANAGARI_SCRIPT.test(trimmed) &&
    trimmed.length <= MAX_DEVANAGARI_VERSE_LINE_LENGTH &&
    !PROSE_LINE_END.test(trimmed)
  );
}

/**
 * True when `paragraphs[index]` is a line of a Devanagari verse by shape,
 * not merely by script: a short Devanagari line, not ending in prose
 * punctuation, in a run of such lines (up to four padas) that closes with
 * "॥" or "||". Hindi prose ends its sentences with "।" too, but never with
 * "॥", and is not followed within a few short lines by a closing "॥".
 */
export function isDevanagariVerseLine(paragraphs: string[], index: number): boolean {
  for (let j = index; j < index + 4; j++) {
    if (!couldBeDevanagariVerseLine(paragraphs[j])) return false;
    if (DEVANAGARI_VERSE_CLOSE.test(paragraphs[j].trim())) return true;
  }
  return false;
}

/**
 * True when `paragraphs[index]` is any line of a quoted verse -- its
 * Devanagari couplet OR its IAST-transliteration couplet directly below
 * it (see isVerseTransliterationLine() above for that shape). A
 * per-paragraph renderer uses this to render every line of a shlokam
 * bold and consistent, verse and transliteration alike -- reported
 * directly from device testing: with only looksLikeSubheading() deciding
 * boldness, a shloka's Devanagari couplet (ending in daṇḍa, so it has
 * "terminal punctuation" and looksLikeSubheading() call it false) stayed
 * plain while its own IAST transliteration directly below it (no daṇḍa
 * in that convention) came out bold by accident -- the same verse,
 * inconsistently styled. This makes bolding intentional and uniform
 * across every shlokam in the app instead of an accident of punctuation.
 */
export function isVerseLine(paragraphs: string[], index: number, text?: string): boolean {
  return (
    (devanagariIsProse(paragraphs)
      ? text !== undefined
        ? devanagariVerseParagraphIndexes(text).has(index)
        : isDevanagariVerseLine(paragraphs, index)
      : DEVANAGARI_SCRIPT.test(paragraphs[index])) ||
    isVerseTransliterationLine(paragraphs, index) ||
    (text !== undefined && iastVerseParagraphIndexes(text).has(index))
  );
}

let cachedDevanagariText: string | null = null;
let cachedDevanagariTargetLength = 0;
let cachedDevanagariIndexes: Set<number> = new Set();

/**
 * Indexes (into paragraphsForReading(text)) of every line of a Devanagari
 * verse, read from the raw text's blank-line blocks, for text whose prose
 * is itself Devanagari (Hindi). A block is a verse when every line is a
 * short Devanagari line not ending in prose punctuation and its last line
 * closes with "॥" or "||". A prose sentence, even a short one ending in
 * "।", is its own block and never closes with "॥". Memoized like
 * iastVerseParagraphIndexes() below.
 */
export function devanagariVerseParagraphIndexes(text: string, targetLength: number = DEFAULT_TARGET_LENGTH): Set<number> {
  if (text === cachedDevanagariText && targetLength === cachedDevanagariTargetLength) return cachedDevanagariIndexes;
  const indexes = new Set<number>();
  let index = 0;
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block
      .split(/\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const isVerse =
      lines.length > 0 &&
      lines.every((line) => couldBeDevanagariVerseLine(line)) &&
      DEVANAGARI_VERSE_CLOSE.test(lines[lines.length - 1]);
    for (const line of lines) {
      const count = splitIntoReadableParagraphs(line, targetLength).length;
      if (isVerse) for (let i = 0; i < count; i++) indexes.add(index + i);
      index += count;
    }
  }
  cachedDevanagariText = text;
  cachedDevanagariTargetLength = targetLength;
  cachedDevanagariIndexes = indexes;
  return indexes;
}

/** A verse line is a single pada or half-verse -- well under a prose paragraph. */
const MAX_VERSE_LINE_LENGTH = 90;
/** ";" is this corpus's IAST rendering of the half-verse daṇḍa (see looksLikeSubheading above). */
const HALF_VERSE_END = /;['")]?$/;
const VERSE_END = /[.;]['")]?$/;

let cachedVerseText: string | null = null;
let cachedVerseTargetLength = 0;
let cachedVerseIndexes: Set<number> = new Set();

/**
 * Indexes (into paragraphsForReading(text)) of every line of a quoted
 * verse given ONLY in IAST -- no Devanagari anywhere near it, so
 * isVerseTransliterationLine()'s structural check can't see it.
 * Reported directly from device testing: the Sudarshana Ashtakam in
 * narasimha-avataram is IAST-only, so each of its lines fell through to
 * looksLikeSubheading() alone -- the two lines without terminal
 * punctuation came out bold, the two ending in ";"/"." stayed plain, the
 * same verse half-bold by accident of punctuation.
 *
 * paragraphsForReading() flattens single and blank-line breaks alike, so
 * this reads the grouping from the raw text instead: a blank-line
 * separated block is a verse when it has 2+ lines, every line is short,
 * a non-final line closes a half-verse with ";", and the block ends in
 * "." or ";". Flowing prose never has that shape -- a prose paragraph is
 * one long line -- and a genuine heading is its own block, never a line
 * inside one of these. Memoized on the last text seen, since renderers
 * call this once per paragraph.
 */
export function iastVerseParagraphIndexes(text: string, targetLength: number = DEFAULT_TARGET_LENGTH): Set<number> {
  if (text === cachedVerseText && targetLength === cachedVerseTargetLength) return cachedVerseIndexes;
  const indexes = new Set<number>();
  let index = 0;
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block
      .split(/\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const isVerse =
      lines.length >= 2 &&
      lines.every((line) => line.length <= MAX_VERSE_LINE_LENGTH && !DEVANAGARI_SCRIPT.test(line)) &&
      lines.slice(0, -1).some((line) => HALF_VERSE_END.test(line)) &&
      VERSE_END.test(lines[lines.length - 1]);
    for (const line of lines) {
      // Must advance exactly as paragraphsForReading() does for this line.
      const count = splitIntoReadableParagraphs(line, targetLength).length;
      if (isVerse) for (let i = 0; i < count; i++) indexes.add(index + i);
      index += count;
    }
  }
  cachedVerseText = text;
  cachedVerseTargetLength = targetLength;
  cachedVerseIndexes = indexes;
  return indexes;
}

/**
 * Not rendered anywhere: the readers show no table of contents. A
 * chapter with two or more named sections is split into sub-chapters
 * under a part instead (BookPart.chapters), and
 * tests/content/text-format.test.ts runs this over every chapter, in
 * every language, to keep it that way -- this is how a chapter that
 * still needs splitting is found.
 *
 * A stricter sibling of looksLikeSubheading(), for a genuinely different
 * job: looksLikeSubheading() decides what to draw in bold (cheap to get
 * occasionally wrong -- a bolded verse line is still readable), but a
 * table of contents is a list of promises to the reader ("tap this, land
 * on that section") and a wrong or noisy one actively hurts trust. Reused
 * directly on real content and refined against it (not designed in the
 * abstract): looksLikeSubheading() alone fires on ~25% of paragraph
 * blocks corpus-wide, including short verse lines, list items ("1)
 * Hayagreeva Stotram"), and a repeated generic label ("Meaning:")
 * appearing 11 times in one chapter -- none of which make a usable table
 * of contents entry. On top of looksLikeSubheading(), an entry must:
 *
 * - not be the chapter's own title repeated as the body's first line
 *   (same convention as stripLeadingDuplicateTitle above);
 * - not itself be a numbered/roman-numeral list marker ("1)", "(iii)") --
 *   otherwise the *last* item of a list immediately followed by a long
 *   paragraph gets mistaken for the paragraph's own heading;
 * - be followed by a real paragraph of substantial prose (not another
 *   short line, not a list item, and at least MIN_FOLLOWING_LENGTH
 *   characters) -- this is what separates an actual section opener from
 *   a citation/attribution line or a mid-list item that merely happens
 *   to precede a long paragraph;
 * - be at least MIN_LABEL_LENGTH characters -- excludes bare short labels
 *   like "Meaning:" that carry no information about what the section is;
 * - appear only once -- a label repeated verbatim elsewhere in the same
 *   chapter (again, "Meaning:") is excluded entirely rather than listed
 *   as several indistinguishable entries.
 *
 * Validated directly against the full 227-chapter Library corpus:
 * 5 chapters (~2%) end up with a table of contents, 16 entries total
 * (~3.2 per chapter that has one) -- e.g. Artha Panchakam's real named
 * sections ("Swarupam of Parabramham," "The Moksha Virodhi," ...
 * "Phala Stuti"). A chapter that is genuinely just flowing narrative
 * (most of JAYA, most Divya Desam Sthala Puranam text) correctly gets
 * zero entries and no table of contents renders at all -- and so does a
 * chapter whose only would-be entry is a single near-duplicate of its
 * own title (different diacritics or wording slipping past
 * stripLeadingDuplicateTitle's exact match above): a one-item "contents"
 * list pointing at nothing but the chapter's own opening line is worse
 * than showing none, so any result with fewer than two entries is
 * discarded (see the length check at the end of this function). 29 of
 * the originally-measured 33 chapters were exactly this false positive,
 * reported directly from device testing. Like every other function in
 * this file, this never changes, reorders, or removes a single
 * character of the source text -- it only decides which existing
 * paragraphs are worth a shortcut.
 */
const LIST_MARKER = /^\(?(\d+|[ivxlcdm]+)[.)]/i;
const MIN_LABEL_LENGTH = 10;
const MIN_FOLLOWING_LENGTH = 150;
const VERSE_CLOSING_LINE = /^[^"]+"$|\|\|(\s*\d+\s*\|\|)?$/;

/**
 * True when `paragraph` opens with a numbered or roman-numeral list
 * marker -- either the "1)"/"(i)" style or the "1."/"i." style (both
 * appear in the corpus; e.g. artha-panchakam's own doctrine list inside
 * swami-desikan-s-return-to-kanchipuram uses "1. ... 2. ... 3. ...").
 * Exported for the same reason as isVerseTransliterationLine() above:
 * findNamedSections() below already excludes these from becoming a
 * table-of-contents entry (a numbered list item is never a section
 * heading on its own), but a per-paragraph renderer calling
 * looksLikeSubheading() directly has no way to know that -- reported
 * directly from device testing, a numbered list like Artha Panchakam's
 * "1) Hayagrīva Stotram" ... "10) Kamasikashatakam" (8 of its 10 items
 * short enough, with no terminal punctuation, to pass
 * looksLikeSubheading() by accident) rendering every item in bold as if
 * each were its own subsection. The "1." variant is a distinct instance
 * of the identical bug: within one 5-item list, items ending in "."
 * (which IS terminal punctuation) rendered plain while items with no
 * trailing punctuation rendered bold -- the same list, inconsistently
 * styled, purely because some item labels happened to end in a period
 * and others didn't.
 */
export function isListItemLine(paragraph: string): boolean {
  return LIST_MARKER.test(paragraph);
}

/**
 * Some source material flags a paragraph as a noteworthy aside about the
 * kshethram -- not part of the main narrative flow, but a "did you know"
 * fact worth calling out distinctly (e.g. "this is the only temple where
 * one can see the Trinity with their wives under the same roof"). The
 * source consistently marked these with a leading asterisk, though with
 * inconsistent spacing/repetition (1 to 3 asterisks, sometimes with a
 * trailing decorative close) -- content/divya-desams/*.json now
 * normalizes every instance to exactly one, unspaced, leading "*" on its
 * own paragraph. An earlier pass mistook this marker for meaningless
 * leftover punctuation and stripped it into a plain paragraph, silently
 * discarding the "this is special" signal the source material intended.
 * Returns the note's text with the marker removed, or null if `paragraph`
 * isn't a special note.
 */
export function extractSpecialNote(paragraph: string): string | null {
  return paragraph.startsWith("*") ? paragraph.slice(1) : null;
}

/**
 * How many of the paragraphs immediately following a special note (at
 * `noteIndex`) belong INSIDE that same note, not as disconnected plain
 * paragraphs after it -- i.e. everything else in the same `\n{2,}`-
 * delimited block the note appears in. Across the full divya-desams
 * corpus, a special note's leading "*" is always the FIRST paragraph of
 * its block (verified directly: every instance has the marker at
 * paragraph index 0 of its block), so anything else sharing that block
 * is part of the same note, not a new, unrelated one that happens to
 * follow it.
 *
 * Two real, reported cases this covers:
 * - sri-rangam's Swayamvyaktha note ends "...the list of these
 *   kshethrams is as follows:" and is directly followed by 8 separate
 *   "1) Vanamamalai" .. "8) Muktinath" paragraphs (each its own
 *   paragraph, single-\n separated) -- list items, per isListItemLine().
 * - tiruttankaa-tooppul's Svāmi Vedānta Deshikan note is followed by two
 *   more plain-prose paragraphs of biography (not list items) and only
 *   THEN a "Some of his greatest works include:" list -- a strictly
 *   list-only span left the two prose paragraphs stranded outside the
 *   box. Likewise tirukkudandai, nachiyarkoil, tiruvahindrapuram, and
 *   others carry a note long enough that splitIntoReadableParagraphs()
 *   (see its own doc comment) breaks it into several DISPLAY paragraphs
 *   for readability -- the "*" marker only survives on the first of
 *   those, so every later paragraph is really still the same note's own
 *   continuation, not new content, even though it no longer starts with
 *   "*" itself.
 *
 * A renderer consumes this many extra paragraphs into the same callout
 * and advances its loop past them.
 */
export function specialNoteListItemSpan(paragraphs: string[], noteIndex: number): number {
  return paragraphs.length - noteIndex - 1;
}

export function findNamedSections(text: string, title: string): NamedSection[] {
  const paragraphs = paragraphsForReading(text);
  const normalizedTitle = title.trim().toLowerCase();
  const seen = new Set<string>();
  const entries: NamedSection[] = [];

  paragraphs.forEach((paragraph, index) => {
    if (index === 0 && paragraph.trim().toLowerCase() === normalizedTitle) return;
    if (isListItemLine(paragraph)) return;
    if (extractSpecialNote(paragraph) !== null) return;
    if (paragraph.length < MIN_LABEL_LENGTH || !looksLikeSubheading(paragraph)) return;

    // A quoted verse printed as a 4-line block -- a Devanagari couplet,
    // blank line, then its IAST-transliteration couplet (e.g. JAYA's
    // Bhagavad Gita shlokas) -- has its transliteration's SECOND pada
    // pass every check here by accident: short, no terminal punctuation
    // (the transliteration convention drops the daṇḍa), followed by
    // substantial prose. (An earlier version of this check excluded any
    // candidate whose immediately-preceding paragraph also
    // looksLikeSubheading() -- too broad: it also silently ate every
    // real heading in this corpus that happens to follow a short
    // "Meaning:" label, e.g. Artha Panchakam's actual section titles.)
    // Detected structurally instead of by guessing at Sanskrit
    // vocabulary: if the paragraph TWO positions back contains
    // Devanagari script, this one is the tail end of that same verse
    // block, not a standalone heading -- Devanagari appears nowhere
    // else in the corpus today.
    // (The plain script test, not isVerseTransliterationLine(): this check
    // predates Hindi-aware verse detection and is kept exactly as it was.)
    if (index >= 2 && DEVANAGARI_SCRIPT.test(paragraphs[index - 2])) return;

    // The closing line of any other quoted verse: a multi-line quotation
    // (a Tamil pāsuram printed in quotation marks) ends in its only `"`,
    // and a transliterated Sanskrit verse ends in "||" (or "|| 1 ||").
    // A heading ends in neither.
    if (VERSE_CLOSING_LINE.test(paragraph.trim())) return;

    const next = paragraphs[index + 1] ?? "";
    if (isListItemLine(next) || looksLikeSubheading(next)) return;
    if (next.length < MIN_FOLLOWING_LENGTH) return;

    const key = paragraph.trim().toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);

    entries.push({ label: paragraph, paragraphIndex: index });
  });

  // A table of contents with exactly one entry has nothing to navigate
  // to -- the single "section" is already the whole chapter. Reported
  // directly from device testing: chapters whose body's first line is a
  // near-duplicate of the chapter's own title (different diacritics or
  // wording -- "Rāma Charama Shlokam" vs. the title's "Rama Charama
  // Shlokam", "Charama Shlokas" vs. "Charama Shlokams") slip past the
  // exact-match check above and end up as a single, useless entry
  // pointing at nothing but the chapter's own opening line. Rather than
  // chase every possible near-duplicate spelling, any result with fewer
  // than two entries is treated the same as genuinely flowing narrative
  // with no structure at all: no table of contents renders.
  return entries.length >= 2 ? entries : [];
}

/**
 * Presentation-only: many chapter bodies across the corpus repeat the
 * chapter's own title as their first line (e.g. a body starting
 * "Bala Kanda: The Divine Beginnings\n\n..." under a screen that
 * already shows that same title in its nav header and its own H1) --
 * a leftover of the source material's own formatting, not something
 * worth editing 100+ content files to remove. This strips only an
 * EXACT match (trimmed, whitespace-collapsed, case-insensitive,
 * diacritic-insensitive) of the title as the text's first line, plus
 * the blank line after it, and returns the text completely untouched
 * otherwise -- never a fuzzy or partial match, so a body that happens
 * to start with a *similar* but not identical line is left exactly
 * as-is. Diacritic-insensitivity (NFD-decompose, drop combining marks)
 * is the one deliberate generalization: reported directly from device
 * testing, "rama-charama-shlokam"'s body opens with "Rāma Charama
 * Shlokam" while its own title is "Rama Charama Shlokam" -- the same
 * word, just transliterated with or without a macron, which a reader
 * sees as the identical heading rendered twice, not two different
 * lines that happen to differ.
 */
export function stripLeadingDuplicateTitle(text: string, title: string): string {
  const normalize = (s: string) =>
    s
      .trim()
      .replace(/\s+/g, " ")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "");
  const newlineIndex = text.indexOf("\n");
  const firstLine = newlineIndex === -1 ? text : text.slice(0, newlineIndex);
  if (normalize(firstLine) !== normalize(title)) return text;
  const rest = newlineIndex === -1 ? "" : text.slice(newlineIndex + 1);
  return rest.replace(/^\n+/, "");
}

/** A commonly-cited average adult silent-reading pace; approximate by design (a badge like Kindle's "X min left", not a precise metric). */
const WORDS_PER_MINUTE = 200;

/**
 * A Kindle/Apple-Books-style "X min read" estimate, from a plain
 * whitespace-separated word count of the raw body text -- rough by
 * nature (works reasonably across every script in the corpus, since
 * Devanagari/Tamil/Kannada/Hindi prose here is all space-separated
 * too), never less than 1 minute for any non-empty text.
 */
export function estimateReadingMinutes(text: string): number {
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;
  if (wordCount === 0) return 0;
  return Math.max(1, Math.round(wordCount / WORDS_PER_MINUTE));
}
