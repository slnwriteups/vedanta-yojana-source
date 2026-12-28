import { requireOptionalNativeModule } from "expo";
import { Platform, TurboModuleRegistry } from "react-native";
import { buildHasBackgroundAudio } from "./nativeFeaturePolicy.ts";

/**
 * What the INSTALLED build can do. JavaScript reaches older builds by OTA
 * (every build on runtime 1.3.0 shares updates), so a feature that needs
 * native code asks here first and falls back when the build lacks it.
 * Never infer this from app.json or Constants: both arrive by OTA (see
 * updateCheckService.ts).
 */

/** Background audio is a build setting, not a module, so it is known by build number. */
export function hasBackgroundAudio(): boolean {
  const application = requireOptionalNativeModule<{ nativeBuildVersion?: string }>("ExpoApplication");
  return buildHasBackgroundAudio(Platform.OS, application?.nativeBuildVersion);
}

/** react-native-webview throws on import when its native half is missing; ask before requiring it. */
export function hasWebView(): boolean {
  return TurboModuleRegistry.get("RNCWebViewModule") != null;
}
