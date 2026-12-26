// One route per public hostname. No cookies, identifiers, raw event table or logging.
const hosts = new Map([
  ["https://weopendoers.org", "website"],
  ["https://menumoir.weopendoers.org", "menumoir"],
  ["https://hairstills.weopendoers.org", "hairstills"],
]);
const pages = [
  "home",
  "everyday",
  "article",
  "blogs",
  "about",
  "involved",
  "kit",
  "discovery",
  "contact",
  "privacy",
  "brand",
  "post",
];
const sources = ["direct", "search", "community", "opendoers", "other"];
const actions = [
  "page_view",
  "workflow_complete",
  "workflow_failed",
  "feature_used",
  "install_observed",
];
const bot =
  /bot|spider|crawler|headless|lighthouse|synthetic|playwright|puppeteer|selenium|codex|chatgpt|curl|wget|automation|monitor/i;

// A rollout allowlist, not a legal determination. Unknown and non-US edges require an explicit choice.
const automaticRegions = new Set(
  "AL AK AZ AR CA CO DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WV WI WY".split(
    " ",
  ),
);
function permitsDefault(cf) {
  return cf?.country === "US" && automaticRegions.has(cf.regionCode);
}

// Parse the entire versioned grammar before any database access.
function parse(body, site, version) {
  const [event, ...rest] = body.split(" ");
  if (!(site ? ["page_view", "open_menumoir"] : actions).includes(event))
    return;
  const take = (value) => rest[0] === value && rest.shift();
  const page = site && event === "page_view" ? rest.shift() : null;
  if (site && event === "page_view" && !pages.some((x) => page === "page_" + x))
    return;
  if (version !== "1" && event === "page_view") {
    const via = rest.shift();
    if (!sources.some((x) => via === "via_" + x)) return;
  }
  if (version === "2-auto" || version === "2-basic") {
    if (event === "install_observed" || rest.length) return;
    return body.split(" ");
  }
  if (!site && event === "page_view") take("standalone");
  if (take("session_start")) {
    const source = rest.shift();
    if (!sources.some((x) => source === "source_" + x)) return;
    if (site) {
      const landing = rest.shift();
      if (
        !pages.some((x) => landing === "landing_" + x) ||
        (page && landing !== "landing_" + page.slice(5))
      )
        return;
    }
  }
  if (take("active_day")) {
    if (take("return_day")) {
      take("retained_d1") || take("retained_d7") || take("retained_d30");
    } else if (!take("first_seen")) return;
    take("active_week");
    take("active_month");
  }
  if (event === "workflow_complete") take("activated");
  if (event === "feature_used") take("adopted");
  if (!rest.length) return body.split(" ");
}
function response(status) {
  return new globalThis.Response(null, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
export default {
  async fetch(req, env) {
    try {
      const url = new URL(req.url),
        product = hosts.get(url.origin),
        h = req.headers,
        version = h.get("x-od-count"),
        policy = req.method === "GET" && version === "policy";
      if (
        !product ||
        env.COUNTS_ENABLED !== "yes" ||
        req.url !== url.origin + "/_od/count" ||
        (!policy && req.method !== "POST")
      )
        return response(404);
      const ua = h.get("user-agent") || "";
      if (
        ((!policy || h.has("origin")) &&
          ![url.origin, "null"].includes(h.get("origin"))) ||
        h.get("sec-fetch-site") !== "same-origin" ||
        h.has("cookie") ||
        h.has("authorization") ||
        h.has("referer") ||
        h.get("sec-gpc") === "1" ||
        h.get("dnt") === "1" ||
        !ua ||
        bot.test(ua) ||
        req.cf?.botManagement?.verifiedBot
      )
        return response(403);
      if (policy) return response(permitsDefault(req.cf) ? 204 : 403);
      if (
        !["1", "2-auto", "2-basic", "2-return"].includes(version) ||
        (version === "2-auto" && !permitsDefault(req.cf)) ||
        !/^text\/plain(;charset=UTF-8)?$/i.test(h.get("content-type") || "") ||
        h.has("content-encoding") ||
        !/^\d{1,3}$/.test(h.get("content-length") || "") ||
        Number(h.get("content-length")) > 220
      )
        return response(403);
      const site = product === "website",
        metrics = parse(await req.text(), site, version);
      if (!metrics) return response(400);
      const legacy = version === "1";
      metrics.push(
        legacy
          ? "legacy_event"
          : version === "2-return"
            ? "return_event"
            : "basic_event",
      );
      if (
        legacy
          ? site && metrics.includes("session_start")
          : metrics[0] === "page_view"
      ) {
        const country = req.cf?.country;
        if (site && /^[A-Z]{2}$/.test(country))
          metrics.push("country_" + country);
        metrics.push(
          /iPad|Tablet/i.test(ua)
            ? "device_tablet"
            : /Mobile|Android/i.test(ua)
              ? "device_mobile"
              : "device_other",
        );
        metrics.push(
          /Edg\//.test(ua)
            ? "browser_edge"
            : /Firefox|FxiOS/.test(ua)
              ? "browser_firefox"
              : /Chrome|CriOS/.test(ua)
                ? "browser_chromium"
                : /Safari/.test(ua)
                  ? "browser_safari"
                  : "browser_other",
        );
      }
      // Store separate marginal counts, never combinations of dimensions.
      const result = await env.COUNTS.prepare(
        `
        INSERT INTO totals(day,product,metric,n)
        SELECT date('now'),?1,value,1 FROM json_each(?2)
        WHERE COALESCE((SELECT n FROM totals WHERE day=date('now') AND product=?1 AND metric='received'),0) < 1000
        ON CONFLICT(day,product,metric) DO UPDATE SET n=n+1`,
      )
        .bind(product, JSON.stringify(["received", ...metrics]))
        .run();
      return response(result.meta.changes ? 204 : 429);
    } catch {
      return response(503);
    }
  },
  async scheduled(_, env) {
    await env.COUNTS.prepare(
      "DELETE FROM totals WHERE day < date('now','-89 days')",
    ).run();
  },
};
