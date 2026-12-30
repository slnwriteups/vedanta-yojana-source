/**
 * Cloudflare Worker: counts requests for the two public manifests the
 * mobile app fetches, tagged by country, and writes them to Workers
 * Analytics Engine.
 *
 * Why this exists at all: the website is a fully static export served by
 * GitHub Pages (next.config.ts, `output: "export"`), so there is no
 * server of this project's own anywhere in the request path and
 * therefore no access log to count anything from. GitHub Pages exposes
 * no per-request analytics to the site owner, and GitHub's release API
 * reports only a running total of APK downloads with no geography and no
 * history.
 *
 * What it measures, and what it deliberately does not: every installed
 * copy of the Android app already fetches
 * https://vedantayojana.org/app-version.json on launch
 * (mobile/services/updateCheckService.ts) and
 * https://vedantayojana.org/content-manifest.json when the Library is
 * opened (mobile/services/libraryCatalogService.ts). Those requests are
 * made today, by the app as already shipped and already described in
 * docs/privacy-policy.html. Counting them at the edge adds no SDK, no
 * identifier, and no new network call -- it observes traffic that
 * already exists. The consequence is that this counts *launches*, not
 * unique devices: distinguishing one device from another would require
 * storing an identifier, which is exactly the tracking this project has
 * publicly committed not to do. Launches per day per country is a
 * proportional signal for active installs, and that is the intended
 * ceiling, not a limitation to be engineered around later.
 *
 * What is recorded per request: the two-letter country, approximate
 * city and region Cloudflare resolves at the edge, the path, and the
 * Cloudflare colo. No IP address, no User-Agent, no cookie, no
 * identifier of any kind, and nothing that could be joined back to a
 * person or a device.
 *
 * It also answers the website's page-view ping (PING_PATH below), which
 * records the same geography, whether the view began a visit, where a
 * visit came from, and which page was viewed -- as totals per page, with
 * nothing that links one page view to another.
 *
 * Deploy: this Worker is bound to a route on the zone rather than a
 * workers.dev URL, so it requires the vedantayojana.org DNS records to
 * be PROXIED (orange cloud) rather than DNS-only. See docs/ANALYTICS.md
 * for the full setup, including the SQL used to read the data back.
 */

/**
 * Paths this Worker is expected to sit in front of. The Worker only
 * ever runs on routes configured in wrangler.toml, so this set is a
 * second, independent guard rather than the primary one: if a route is
 * ever widened by accident (a `vedantayojana.org/*` catch-all, say),
 * the data set still does not silently start collecting the browsing
 * paths of every human visitor to the website. Page views for the
 * website are measured separately and by consent-free aggregate means
 * (the Cloudflare Web Analytics beacon in app/layout.tsx); this Worker
 * is only ever about the app's own two manifest fetches.
 */
const COUNTED_PATHS = new Set(["/app-version.json", "/content-manifest.json"]);

/**
 * The website's own page-view ping (components/SitePing.tsx). Unlike the
 * manifests above, nothing lives at this path on GitHub Pages: the
 * Worker answers it itself and never forwards it to the origin.
 *
 * The page sends no title and no identifier -- only its path (`p=`) and
 * `?v=1` when the page load is a *visit* (the reader arrived from another
 * site, a search engine, a shared link, or typed the address) or `?v=0`
 * for a further page within the same visit. That is the same cookieless
 * definition of a visit Cloudflare Web Analytics uses, and it is what
 * stands in for a "session" here: counting true sessions would require
 * a cookie or a stored identifier, which this project does not use.
 */
const PING_PATH = "/_ping";

/**
 * The app's ping types and the row kind each is filed under. Android
 * keeps the codes its installed builds already send ("app", "ad"); iOS
 * has its own ("ios", "iosd"). Any other type is not an app row.
 */
const APP_KINDS = {
  app: "app",
  ad: "app-depth",
  ios: "ios",
  iosd: "ios-depth",
};

/**
 * The geography recorded for every data point: country, then the
 * approximate city and region Cloudflare derives from the connection at
 * the edge. City-level geolocation is coarse (it names the nearest
 * large place the network is registered to, often the ISP's city), so
 * it is a "where is traction coming from" signal, not a location.
 */
function geography(request) {
  const cf = request.cf ?? {};
  return {
    country: cf.country ?? "XX",
    colo: cf.colo ?? "unknown",
    city: cf.city ?? "",
    region: cf.region ?? "",
  };
}

/**
 * Networks that are data centres and clouds rather than homes, offices or
 * phone carriers, by Cloudflare's autonomous-system number for the
 * connection. Search-engine and social crawlers (Googlebot, Bingbot,
 * Meta's and Apple's), uptime checkers, scrapers and CI runners all arrive
 * from these; readers almost never do. Deliberately absent: Cloudflare,
 * Akamai and Fastly, whose networks carry iCloud Private Relay and WARP
 * users, and every consumer ISP and mobile carrier.
 */
const DATA_CENTRE_ASNS = new Set([
  8075, 8068, // Microsoft (Azure, Bingbot, GitHub Actions runners)
  15169, 19527, 396982, // Google (Googlebot, Google Cloud)
  16509, 14618, // Amazon Web Services
  32934, // Meta (link previews and crawlers)
  714, // Apple (Applebot)
  31898, // Oracle Cloud
  36351, // IBM Cloud
  14061, // DigitalOcean
  16276, // OVHcloud
  24940, // Hetzner
  63949, // Akamai Connected Cloud (Linode)
  20473, // Vultr
  51167, // Contabo
  12876, // Scaleway
  60781, // Leaseweb
  9009, // M247
  45102, 37963, // Alibaba Cloud
  132203, 45090, // Tencent Cloud
  136907, // Huawei Cloud
]);

/**
 * Whether a row is automated traffic rather than a reader, recorded as a
 * tag and never as the evidence behind it: "dc" when the connection comes
 * from a data-centre network (above), "auto" when the website's own page
 * found itself running in an automated or self-declared crawler browser
 * (it sends `a=1`; the browser's details never leave it), "vb" when
 * Cloudflare marks the client a verified bot, and "" for everything else.
 * The dashboard leaves every tagged row out of its counts.
 */
function automation(request, url) {
  const cf = request.cf ?? {};
  if (cf.botManagement?.verifiedBot) return "vb";
  if (DATA_CENTRE_ASNS.has(Number(cf.asn))) return "dc";
  if (url.searchParams.get("a") === "1") return "auto";
  return "";
}

/**
 * Where a visit came from, as sent by the page: the referring site's host
 * name only ("google.com"), "(direct)" when there was none, and "" for a
 * page view that did not begin a visit. Anything that is not a plain host
 * name is recorded as "(direct)" rather than stored as sent.
 */
function visitSource(url) {
  if (url.searchParams.get("v") !== "1") return "";
  const host = (url.searchParams.get("s") ?? "").toLowerCase().replace(/^www\./, "");
  return /^[a-z0-9.-]{1,100}$/.test(host) ? host : "(direct)";
}

/**
 * The page a view was of, as sent by the site: its path only ("/library"),
 * without a trailing slash. Anything that is not a plain path -- too
 * long, or with characters a route here never has -- is recorded as
 * "(other)" rather than stored as sent, and a missing path as "".
 */
function pagePath(url) {
  const raw = url.searchParams.get("p") ?? "";
  if (!raw.startsWith("/")) return "";
  const path = raw.length > 1 ? raw.replace(/\/+$/, "") || "/" : raw;
  return /^\/[\p{L}\p{M}\p{N}\/_.~%-]{0,200}$/u.test(path) ? path : "(other)";
}

/** The site language a view was in ("en", "ta", …), or "" if not a plain code. */
function pageLanguage(url) {
  const code = url.searchParams.get("l") ?? "";
  return /^[a-z]{2,3}$/.test(code) ? code : "";
}

/**
 * The page this view was reached FROM, when that page was on this site --
 * the raw material for "readers who opened this chapter opened that one
 * next". Empty for the first page of a visit, which was reached from
 * outside.
 *
 * It is one hop, not a trail: the row knows the page before this one and
 * nothing before that, and there is no identifier to join rows by, so no
 * sequence longer than a pair can be reconstructed from this data. The
 * Any pair seen fewer than five times is additionally discarded when the
 * counts are read back, so one reader's unusual route cannot be singled out.
 */
function fromPath(url) {
  const raw = url.searchParams.get("f") ?? "";
  if (!raw.startsWith("/")) return "";
  const path = raw.length > 1 ? raw.replace(/\/+$/, "") || "/" : raw;
  return /^\/[\p{L}\p{M}\p{N}\/_.~%-]{0,200}$/u.test(path) ? path : "(other)";
}

/**
 * How far down a page the reader reached, in quarters: 0, 25, 50, 75 or
 * 100. Anything else -- a value not sent by this site's own page -- is
 * discarded rather than stored.
 */
function readDepth(url) {
  const raw = Number(url.searchParams.get("d"));
  return [0, 25, 50, 75, 100].includes(raw) ? raw : -1;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === PING_PATH) {
      try {
        if (request.method === "POST" && env.REQUEST_STATS) {
          const geo = geography(request);
          const depth = readDepth(url);
          // blob10 on every row: the automation tag (see automation()).
          const bot = automation(request, url);

          // The Android and iOS apps report the same two things the
          // website does, from mobile/services/readingPingService.ts.
          // Their rows are their own kinds rather than "web", because a
          // screen route and a page path are different namespaces and
          // summing them would invent a number that is neither; and each
          // platform has its own kind, so Android figures stay exactly
          // what they were and the two apps are counted side by side.
          const type = url.searchParams.get("t");
          const kind = Object.hasOwn(APP_KINDS, type) ? APP_KINDS[type] : null;

          if (kind) {
            const isDepth = kind.endsWith("-depth");
            // A depth value this site's own screens never send is
            // discarded rather than stored.
            if (!isDepth || depth >= 0) env.REQUEST_STATS.writeDataPoint({
              blobs: [
                geo.country,
                kind,
                geo.colo,
                geo.city,
                geo.region,
                "",
                pagePath(url),
                isDepth ? "" : pageLanguage(url),
                isDepth ? "" : fromPath(url),
                bot,
              ],
              // A depth row is not a screen view and must never be
              // counted as one, exactly as on the website.
              doubles: isDepth ? [0, 0, depth] : [1, 0],
              indexes: [geo.country],
            });
          } else if (type === "d") {
            // Read depth is its own kind of row rather than an extra
            // field on a page view, because a page view is reported when
            // a page opens and depth only when it is left. Writing both
            // onto one row would mean either holding the view back until
            // the reader leaves, or counting the page twice. "web-depth"
            // is not "web", so every existing query -- views, visits,
            // sources, pages, languages, places -- is unaffected by it.
            if (depth >= 0) {
              env.REQUEST_STATS.writeDataPoint({
                blobs: [geo.country, "web-depth", geo.colo, geo.city, geo.region, "", pagePath(url), "", "", bot],
                // double1 is 0: this row is not a page view and must
                // never be counted as one. double3 carries the quarter.
                doubles: [0, 0, depth],
                indexes: [geo.country],
              });
            }
          } else {
            env.REQUEST_STATS.writeDataPoint({
              // Same blob layout as the manifest counts, with "web" in the
              // path slot so every existing per-path query is unaffected.
              // blob6: the visit's source (see visitSource). blob7: the page
              // viewed (see pagePath). blob8: its language (see pageLanguage).
              // blob9: the page this one was reached from (see fromPath).
              blobs: [geo.country, "web", geo.colo, geo.city, geo.region, visitSource(url), pagePath(url), pageLanguage(url), fromPath(url), bot],
              // double1: one page view. double2: 1 when that view began a
              // visit, so SUM(double2 * _sample_interval) counts visits.
              doubles: [1, url.searchParams.get("v") === "1" ? 1 : 0],
              indexes: [geo.country],
            });
          }
        }
      } catch {
        // A lost page view is not worth an error in the reader's console.
      }
      // 204 whatever happened: the page ignores the answer, and there is
      // nothing on the origin to forward to.
      return new Response(null, { status: 204 });
    }

    // Fail-open by construction: the recording step is wrapped so that
    // no analytics failure can ever turn into a failed manifest fetch.
    // updateCheckService.checkForUpdate() treats any error as "no
    // update available" and libraryCatalogService degrades to the
    // bundled catalog, so a throw here would silently suppress update
    // prompts for every user -- an unacceptable price for a metric.
    try {
      if (request.method === "GET" && COUNTED_PATHS.has(url.pathname) && env.REQUEST_STATS) {
        const geo = geography(request);
        env.REQUEST_STATS.writeDataPoint({
          // blob1: country, blob2: path, blob3: edge colo, blob4: city,
          // blob5: region. City and region were appended after the first
          // deploy, so older rows read as empty strings there.
          // blob10: the automation tag (see automation()); 6 to 9 are
          // the page-view fields, unused here.
          blobs: [geo.country, url.pathname, geo.colo, geo.city, geo.region, "", "", "", "", automation(request, url)],
          // Analytics Engine samples under load; every query must sum
          // _sample_interval rather than count rows (see
          // docs/ANALYTICS.md). double1 is kept at 1 so that
          // SUM(double1 * _sample_interval) reads as a request count.
          doubles: [1],
          // The index is the sampling key -- queries filter by country
          // far more often than by anything else here.
          indexes: [geo.country],
        });
      }
    } catch {
      // Intentionally swallowed: see above.
    }

    // Pass through to the origin (GitHub Pages) unchanged. Nothing about
    // the response is rewritten -- the manifests' own Cache-Control and
    // CORS headers are what the app already depends on.
    return fetch(request);
  },
};
