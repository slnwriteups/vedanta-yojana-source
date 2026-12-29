import { useEffect } from "react";
import { Linking, View } from "react-native";
import { Stack, useRouter } from "expo-router";
import { useTheme } from "../../../theme";
import { useLanguage } from "../../../language-context.ts";
import { useT } from "../../../ui-strings.ts";
import { useMapFullScreen } from "../../../services/mapFullScreen.ts";
import { hasWebView } from "../../../services/nativeFeatures.ts";
import { templeMapUrl } from "../../../services/templeMap.ts";
import type { TempleMapView as TempleMapViewType } from "../../../components/TempleMapView";

/** The map of the 108 Divya Desams. Builds without react-native-webview send the reader to the browser. */
export default function TempleMapScreen() {
  const theme = useTheme();
  const t = useT();
  const router = useRouter();
  const { language } = useLanguage();
  const inApp = hasWebView();
  const full = useMapFullScreen();

  useEffect(() => {
    if (inApp) return;
    void Linking.openURL(templeMapUrl(language)).catch(() => {});
    if (router.canGoBack()) router.back();
    else router.replace("/divya-desams" as never);
  }, [inApp, language, router]);

  // Required here, never imported at the top: see TempleMapView.
  const MapView = inApp ? (require("../../../components/TempleMapView") as { TempleMapView: typeof TempleMapViewType }).TempleMapView : null;

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      {/* No swipe-back: dragging the map from the screen's edge would leave it. */}
      <Stack.Screen options={{ title: t("templeMapShortTitle"), gestureEnabled: false, headerShown: !full }} />
      {MapView ? <MapView /> : null}
    </View>
  );
}
