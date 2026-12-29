import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, BackHandler, Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { WebView } from "react-native-webview";
import { layout, radius, spacing, typography, useTheme } from "../theme";
import { useLanguage } from "../language-context.ts";
import { useT } from "../ui-strings.ts";
import { setMapFullScreen } from "../services/mapFullScreen.ts";
import { MAP_BACK_SCRIPT, classifyMapLink, mapInsetsScript, readMapMessage, templeMapUrl } from "../services/templeMap.ts";

/**
 * The map, shown inside the app. Loaded only through a lazy require behind
 * hasWebView() (app/(tabs)/divya-desams/map.tsx): importing this file on a
 * build without react-native-webview throws.
 *
 * A temple's page opens the app's own screen; Google Maps, phone numbers
 * and any other site leave the app.
 *
 * Full screen is the page's own mode. The page says when it starts and ends;
 * the app then hides its header (map.tsx) and tab bar, and sends Android's
 * Back button to the page until it has left full screen.
 */
export function TempleMapView() {
  const theme = useTheme();
  const t = useT();
  const router = useRouter();
  const { language } = useLanguage();
  // Kept as first opened: the map has its own language menu.
  const [uri] = useState(() => templeMapUrl(language));
  const [failed, setFailed] = useState(false);
  const web = useRef<WebView<object>>(null);
  const [full, setFull] = useState(false);
  const { top, right, bottom, left } = useSafeAreaInsets();
  // Outside full screen the app's own bars already cover the edges.
  const edges = mapInsetsScript(full ? { top, right, bottom, left } : { top: 0, right: 0, bottom: 0, left: 0 });

  function fail() {
    setFull(false);
    setFailed(true);
  }

  useEffect(() => {
    web.current?.injectJavaScript(edges);
  }, [edges]);

  // Only while this screen is in front: a temple's page opened from the map keeps the tab bar and its own Back.
  useFocusEffect(
    useCallback(() => {
      setMapFullScreen(full);
      if (!full) return;
      const back = BackHandler.addEventListener("hardwareBackPress", () => {
        web.current?.injectJavaScript(MAP_BACK_SCRIPT);
        return true;
      });
      return () => {
        back.remove();
        setMapFullScreen(false);
      };
    }, [full])
  );

  function follow(url: string): boolean {
    const link = classifyMapLink(url);
    if (link.kind === "map") return true;
    if (link.kind === "temple") router.push(`/divya-desams/${link.slug}` as never);
    else if (link.kind === "external") void Linking.openURL(url).catch(() => {});
    return false;
  }

  // The app has its own header and back button, and its own light/dark
  // setting. This runs before the page exists (so nothing flashes) and again
  // once it has loaded, because Android does not always run the early one.
  const prepare = `(function(){function go(){var r=document.documentElement;if(!r)return false;r.setAttribute('data-theme','${theme.scheme}');if(!document.getElementById('in-app')){var s=document.createElement('style');s.id='in-app';s.textContent='header .home{display:none!important}header h1{order:-1}';(document.head||r).appendChild(s);}return true;}if(!go()){new MutationObserver(function(m,o){if(go())o.disconnect();}).observe(document,{childList:true});}})();true;`;

  if (failed) {
    return (
      <View style={[styles.message, { backgroundColor: theme.colors.background }]}>
        <Text style={[styles.text, { color: theme.colors.foreground }]}>{t("templeMapOffline")}</Text>
        <Pressable accessibilityRole="button" onPress={() => setFailed(false)} style={[styles.retry, { backgroundColor: theme.colors.accent }]}>
          <Text style={[styles.retryLabel, { color: theme.colors.onAccent }]}>{t("bookTryAgain")}</Text>
        </Pressable>
      </View>
    );
  }

  return (
    // <object>: the library's default type parameter makes every prop `never`.
    <WebView<object>
      ref={web}
      source={{ uri }}
      style={{ backgroundColor: theme.colors.background }}
      originWhitelist={["https://*", "tel:*", "about:*"]}
      onShouldStartLoadWithRequest={(request) => follow(request.url)}
      onOpenWindow={(event) => void follow(event.nativeEvent.targetUrl)}
      setSupportMultipleWindows={false}
      injectedJavaScriptBeforeContentLoaded={prepare}
      injectedJavaScript={prepare}
      onMessage={(event) => {
        const message = readMapMessage(event.nativeEvent.url, event.nativeEvent.data);
        if (!message) return;
        setFull(message.full);
        // A page that has just reloaded has lost the edges it was given.
        web.current?.injectJavaScript(edges);
      }}
      onError={fail}
      onHttpError={(event) => {
        if (event.nativeEvent.url.startsWith(uri.split("?")[0]) && event.nativeEvent.statusCode >= 400) fail();
      }}
      onContentProcessDidTerminate={() => web.current?.reload()}
      onRenderProcessGone={fail}
      startInLoadingState
      renderLoading={() => (
        <View style={[StyleSheet.absoluteFill, styles.message, { backgroundColor: theme.colors.background }]}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      )}
      bounces={false}
      overScrollMode="never"
      contentInsetAdjustmentBehavior="never"
      allowsBackForwardNavigationGestures={false}
      allowFileAccess={false}
    />
  );
}

const styles = StyleSheet.create({
  message: { flex: 1, alignItems: "center", justifyContent: "center", gap: spacing.lg, padding: spacing.xl },
  text: { fontSize: typography.body, textAlign: "center" },
  retry: { minHeight: layout.minTouchTarget, justifyContent: "center", paddingHorizontal: spacing.xl, borderRadius: radius.md },
  retryLabel: { fontSize: typography.body, fontWeight: "600" },
});
