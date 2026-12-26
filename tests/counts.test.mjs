import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { createCounts } from "../src/counts.mjs";
import worker from "../counts/worker.mjs";
const origin = "https://weopendoers.org";
const productClient = async (product) =>
  (
    await import(
      "data:text/javascript;base64," +
        execFileSync(process.execPath, [
          "scripts/product-counts.mjs",
          product,
        ]).toString("base64")
    )
  ).createCounts;
function fixture(make = createCounts, product = "website") {
  const entries = new Map(),
    requests = [],
    handlers = {};
  const w = {
    navigator: { userAgent: "Mozilla/5.0" },
    location: new URL(
      product === "website"
        ? origin + "/about/#hidden"
        : "https://" + product + ".weopendoers.org/",
    ),
    AbortSignal: globalThis.AbortSignal,
    document: {
      visibilityState: "visible",
      referrer: "https://www.google.com/search?q=protected",
      addEventListener: (k, f) => (handlers[k] = f),
    },
    addEventListener: (k, f) => (handlers[k] = f),
    localStorage: {
      getItem: (k) => entries.get(k) ?? null,
      setItem: (k, v) => entries.set(k, v),
      removeItem: (k) => entries.delete(k),
    },
    fetch: async (url, options) => {
      requests.push({ url, ...options });
      throw Error("offline");
    },
  };
  const init = () => make({ product, allowed: () => true }, w);
  return { entries, requests, w, handlers, init, c: init() };
}
function database() {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("counts/schema.sql", "utf8"));
  const env = {
    COUNTS_ENABLED: "yes",
    COUNTS: {
      prepare: (sql) => {
        const run = (...args) => ({ meta: db.prepare(sql).run(...args) });
        return { run, bind: (...args) => ({ run: () => run(...args) }) };
      },
    },
  };
  return { db, env };
}
function post(env, body, headers = {}, host = origin) {
  const req = new globalThis.Request(host + "/_od/count", {
    method: "POST",
    body,
    headers: {
      "User-Agent": "Mozilla/5.0 Chrome/125",
      "Sec-Fetch-Site": "same-origin",
      "X-OD-Count": "1",
      Origin: host,
      "Content-Length": String(body.length),
      ...headers,
    },
  });
  return worker.fetch(req, env).then((r) => r.status);
}
test("off before consent, one per document and no URLs or open fields", async () => {
  const { requests, entries, c, init } = fixture();
  c.start();
  c.record("open_menumoir");
  assert.equal(entries.size + requests.length, 0);
  assert(c.setEnabled(true));
  c.start();
  c.record("fictional secret");
  c.record({});
  init().start();
  assert.equal(requests.length, 2);
  assert.equal(
    requests[0].body,
    "page_view page_about session_start source_search landing_about active_day first_seen active_week active_month",
  );
  assert.equal(requests[1].body, "page_view page_about");
  for (const r of requests) {
    assert.equal(r.url, origin + "/_od/count");
    assert.equal(r.credentials, "omit");
    assert.equal(r.referrerPolicy, "no-referrer");
    assert.equal(r.redirect, "error");
    assert.equal(r.mode, "same-origin");
    assert.deepEqual(r.headers, { "X-OD-Count": "1" });
  }
  c.clear();
  init().start();
  assert.equal(entries.size, 0);
  assert.equal(requests.length, 2);
});
test("origin gates, test markers, privacy settings, bot filters and storage failures", () => {
  for (const change of [
    (x) => (x.w.location = new URL("http://localhost/")),
    (x) => (x.w.location = new URL("https://preview.pages.dev/")),
    (x) => (x.w.location.search = "?secret"),
    (x) => (x.w.navigator.webdriver = true),
    (x) => (x.w.navigator.globalPrivacyControl = true),
    (x) => (x.w.navigator.doNotTrack = "1"),
    (x) => (x.w.navigator.userAgent = "HeadlessChrome"),
    (x) => (x.w.document.referrer = "http://127.0.0.1/"),
    (x) => x.entries.set("od.internal", "1"),
    (x) => (x.w.localStorage = null),
  ]) {
    const x = fixture();
    change(x);
    x.c.start();
    assert.equal(x.c.setEnabled(true), false);
    assert.equal(x.requests.length, 0);
  }
});
test("revocation during counter persistence cannot restore consent", () => {
  const { w, c, init, entries, requests } = fixture();
  c.setEnabled(true);
  const store = w.localStorage.setItem;
  w.localStorage.setItem = (k, v) => {
    init().clear();
    store(k, v);
  };
  c.start();
  assert(!init().enabled());
  assert.equal(entries.size + requests.length, 0);
});
test("cold and resumed product sessions, standalone, activation, adoption and retention", async (t) => {
  const start = Date.UTC(2026, 0, 1);
  t.mock.timers.enable({ apis: ["Date"], now: start });
  for (const product of ["menumoir", "hairstills"]) {
    const { w, c, handlers, requests } = fixture(
      await productClient(product),
      product,
    );
    const { env } = database();
    const base = Date.now();
    w.navigator.standalone = true;
    c.start();
    c.setEnabled(true);
    c.start();
    handlers.visibilitychange();
    assert.equal(requests.length, 1);
    assert.match(requests[0].body, /standalone/);
    for (const event of [
      "workflow_complete",
      "feature_used",
      "workflow_failed",
    ]) {
      c.record(event);
      c.record(event);
    }
    handlers.appinstalled({ isTrusted: true });
    assert.equal(
      requests.filter((r) => r.body.includes("activated")).length,
      1,
    );
    assert.equal(requests.filter((r) => r.body.includes("adopted")).length, 1);
    for (const day of [1, 7, 30]) {
      t.mock.timers.setTime(base + day * 86400000);
      handlers.visibilitychange();
      handlers.visibilitychange();
      assert.equal(
        requests.filter((r) => r.body.includes("retained_d" + day)).length,
        1,
      );
    }
    for (const r of requests)
      assert.equal(await post(env, r.body, {}, w.location.origin), 204);
    t.mock.timers.setTime(base + 180 * 86400000);
    assert(!c.enabled());
  }
});
test("atomic aggregate-only insert, strict input, kill switch, quota and expiration", async () => {
  const { env, db } = database();
  const body =
    "page_view page_home session_start source_direct landing_home active_day first_seen active_week active_month";
  for (const bad of [
    body + " extra",
    body + " page_view",
    "page_view page_secret",
    "page_view page_home active_day",
    "workflow_complete",
    "page_view page_home\n",
    body.replace("source_direct", "source_email"),
  ])
    assert.equal(await post(env, bad), 400);
  for (const reject of [
    { Cookie: "fixture" },
    { Referer: origin },
    { Authorization: "fixture" },
    { Origin: "https://example.org" },
    { "Sec-Fetch-Site": "cross-site" },
    { "User-Agent": "Googlebot" },
    { "X-OD-Count": "2" },
    { "Sec-GPC": "1" },
  ])
    assert.equal(await post(env, body, reject), 403);
  assert.equal(await post({}, body), 404);
  assert.equal(await post({ COUNTS_ENABLED: "yes" }, body), 503);
  assert.equal(db.prepare("SELECT count(*) n FROM totals").get().n, 0);
  assert.equal(await post(env, body), 204);
  assert.equal(
    db.prepare("SELECT n FROM totals WHERE metric='page_view'").get().n,
    1,
  );
  db.exec("UPDATE totals SET n=1000 WHERE metric='received'");
  assert.equal(await post(env, body), 429);
  assert.equal(
    db.prepare("SELECT n FROM totals WHERE metric='page_view'").get().n,
    1,
  );
  db.exec("UPDATE totals SET day=date('now','-90 days')");
  await worker.scheduled(null, env);
  assert.equal(db.prepare("SELECT count(*) n FROM totals").get().n, 0);
});

test("the published choice and notice follow the website release switch", () => {
  const page = readFileSync("dist/privacy/index.html", "utf8");
  assert.match(page, /Google Search Console/);
  const enabled = process.env.PUBLIC_USAGE_COUNTS === "yes";
  assert.equal(page.includes('id="usage-counts"'), enabled);
  assert.equal(page.includes("turned off Cloudflare"), !enabled);
  assert.doesNotMatch(page, /static\.cloudflareinsights|googletagmanager\.com/);
});

test("reports exclude launch QA, open periods and cross-host browser sums", () => {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync("counts/schema.sql", "utf8"));
  db.exec(`INSERT INTO totals VALUES
    ('2026-12-26','website','page_view',99),
    ('2027-01-29','website','page_view',2),
    ('2027-01-29','menumoir','page_view',3),
    ('2027-01-29','website','active_day',2),
    ('2027-01-29','website','first_seen',2),
    ('2027-01-30','website','retained_d1',1),
    ('2027-01-29','website','active_week',2),
    ('2027-01-29','website','active_month',2),
    ('2027-02-01','website','active_week',9),
    ('2027-02-01','website','active_month',9),
    ('2027-02-02','website','active_day',9)`);
  const [overview, daily, weekly, monthly, cohorts, coverage] = readFileSync(
    "counts/reports.sql",
    "utf8",
  )
    .replaceAll("'now'", "'2027-02-02'")
    .split(";")
    .filter((s) => s.trim())
    .map((s) => db.prepare(s).all());
  assert.deepEqual(
    overview
      .filter((r) => r.product === "all")
      .map((r) => [r.metric, r.observations]),
    [["page_view", 5]],
  );
  assert.ok(daily.length && daily.every((r) => r.day === "2027-01-29"));
  assert.deepEqual(
    weekly.map((r) => r.wau),
    [2],
  );
  assert.deepEqual(
    monthly.map((r) => r.mau),
    [2],
  );
  assert.deepEqual(
    cohorts.map((r) => r.percent),
    [50],
  );
  assert.equal(coverage[0].oldest, "2026-12-26");
  db.close();
});
