import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * In expo-file-system 58, the bare "expo-file-system" entry still exports
 * the old function names (createDownloadResumable, getContentUriAsync,
 * downloadAsync, ...), but as stubs that throw at runtime. TypeScript does
 * not notice. That silently broke the in-app APK update: every tap fell
 * back to opening GitHub in the browser. Old-style calls must import from
 * "expo-file-system/legacy"; the bare entry is for File, Directory, Paths.
 */
const MOBILE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const LEGACY_NAMES = /\b(createDownloadResumable|getContentUriAsync|downloadAsync|readAsStringAsync|writeAsStringAsync|deleteAsync|getInfoAsync|makeDirectoryAsync|moveAsync|copyAsync|uploadAsync|readDirectoryAsync)\b/;

function sources(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === "node_modules" || e.name.startsWith(".")) return [];
    const full = path.join(dir, e.name);
    return e.isDirectory() ? sources(full) : /\.(ts|tsx)$/.test(e.name) ? [full] : [];
  });
}

test("no app source calls an old expo-file-system function through the bare entry", () => {
  const offenders = sources(MOBILE).filter((file) => {
    if (file.includes(`${path.sep}tests${path.sep}`)) return false;
    const src = fs.readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    const namespaces = [...src.matchAll(/import \* as (\w+) from "expo-file-system"/g)].map((m) => m[1]);
    const named = [...src.matchAll(/import \{([^}]*)\} from "expo-file-system"/g)].some((m) => LEGACY_NAMES.test(m[1]));
    return named || namespaces.some((ns) => new RegExp(`\\b${ns}\\.`).test(src) && LEGACY_NAMES.test(src));
  });
  assert.deepEqual(offenders.map((f) => path.relative(MOBILE, f)), []);
});
