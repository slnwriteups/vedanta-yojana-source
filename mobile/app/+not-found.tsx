import { Redirect, usePathname } from "expo-router";
import { fallbackPathFor } from "../services/appLinks.ts";

/**
 * A link the app has no screen for (for example a website path under
 * /library that is deeper than a chapter) lands on the section it was under,
 * or Home, instead of expo-router's developer "Unmatched Route" page.
 */
export default function NotFound() {
  const pathname = usePathname();
  return <Redirect href={fallbackPathFor(pathname) as never} />;
}
