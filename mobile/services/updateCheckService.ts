import { requireOptionalNativeModule } from "expo";
import { Platform } from "react-native";
import { isTrustedApkUrl } from "./apkUrlPolicy.ts";

/**
 * Vedanta Yojana is distributed as a direct-download APK, not through
 * Google Play -- so there is no OS-level background update mechanism
 * the way a Play Store install gets one. This is the closest
 * equivalent achievable outside the Play Store, and the same pattern
 * every other directly-distributed Android app (F-Droid, Obtainium,
 * etc.) uses: fetch a small, publicly hosted version manifest, compare
 * it against this exact running build's own versionCode, and if newer,
 * tell the caller so it can prompt the person to download and install
 * the update themselves. A normal app has no OS permission to silently
 * install an update over itself -- only the Play Store's own installer
 * has that -- so "check and prompt" is the real ceiling here, not a
 * missing feature.
 *
 * The installed versionCode must come from the APK itself, never from
 * JavaScript. The bundle and `Constants.expoConfig` both arrive by OTA:
 * after an update launches, expo-constants returns that update's
 * manifest `extra.expoClient`, which is mobile/app.json as it stood when
 * the update was published. Android's runtime follows `expo.version`, so
 * every APK on runtime 1.3.0 gets the same updates; once a versionCode
 * bump reached main, an older APK running that update believed it was
 * the new build and never saw the prompt (v18 installs read 19 that way).
 *
 * expo-application's native module reads PackageManager's versionCode.
 * It is not a direct dependency, but expo-notifications depends on it,
 * so autolinking has compiled it into every APK on runtime 1.3.0 (v18 on)
 * and every iOS build; mobile/tests/update-check-version.test.ts keeps it
 * linked. Using it adds no native code.
 */

const VERSION_MANIFEST_URL = "https://vedantayojana.org/app-version.json";
const FETCH_TIMEOUT_MS = 8000;

export interface UpdateInfo {
  latestVersionCode: number;
  latestVersion: string;
  downloadUrl: string;
  notes: string;
}

interface VersionManifest {
  android: {
    versionCode: number;
    version: string;
    url: string;
    notes?: string;
  };
}

function isValidManifest(value: unknown): value is VersionManifest {
  if (typeof value !== "object" || value === null) return false;
  const android = (value as Record<string, unknown>).android;
  if (typeof android !== "object" || android === null) return false;
  const a = android as Record<string, unknown>;
  return typeof a.versionCode === "number" && typeof a.version === "string" && typeof a.url === "string";
}

/**
 * The versionCode of the APK installed on this phone, or null if the
 * build somehow lacks expo-application's native module. Null means no
 * prompt: guessing from JavaScript is exactly the bug described above.
 */
export function installedVersionCode(): number | null {
  const application = requireOptionalNativeModule<{ nativeBuildVersion?: string }>("ExpoApplication");
  const versionCode = Number(application?.nativeBuildVersion);
  return Number.isInteger(versionCode) && versionCode > 0 ? versionCode : null;
}

/**
 * Returns update details if a newer build is published, or null if
 * not on Android, already current, unreachable, or the manifest is malformed -- never
 * throws, and never fabricates an update that isn't real. The caller
 * fires this fire-and-forget on mount; it must never block app
 * startup or be treated as an error when it resolves to null.
 */
export async function checkForUpdate(): Promise<UpdateInfo | null> {
  // iOS installs come from the App Store, which delivers native updates
  // itself; pointing an iPhone at an APK download would be meaningless
  // (and is grounds for App Store rejection under guideline 2.5.2).
  if (Platform.OS !== "android") return null;
  const currentVersionCode = installedVersionCode();
  if (currentVersionCode === null) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
  try {
    const response = await fetch(VERSION_MANIFEST_URL, { signal: controller.signal });
    if (!response.ok) return null;
    const data: unknown = await response.json();
    if (!isValidManifest(data)) return null;
    if (data.android.versionCode <= currentVersionCode) return null;
    // Never offer an APK from anywhere but the official releases repository.
    if (!isTrustedApkUrl(data.android.url)) return null;
    return {
      latestVersionCode: data.android.versionCode,
      latestVersion: data.android.version,
      downloadUrl: data.android.url,
      notes: data.android.notes ?? "",
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
