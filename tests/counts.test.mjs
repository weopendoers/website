import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { execFileSync } from "node:child_process";
import process from "node:process";
import { parse } from "ultrahtml";
import { querySelectorAll } from "ultrahtml/selector";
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
function post(env, body, headers = {}, host = origin, cf) {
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
  req.cf = cf;
  return worker.fetch(req, env).then((r) => r.status);
}
const tick = () => new Promise((resolve) => globalThis.setTimeout(resolve, 0));
const california = { country: "US", regionCode: "CA" };
function controlled(x, status = 204) {
  x.w.fetch = async (url, options) => {
    x.requests.push({ url, ...options });
    return { status: options.method === "GET" ? status : 204 };
  };
}
test("regional default is eventless until allowed, with no stored site activity", async () => {
  const x = fixture();
  controlled(x);
  const { c, requests, entries, handlers } = x;
  c.start();
  c.start();
  assert(c.pending());
  assert.equal(requests.length, 1);
  assert.equal(requests[0].method, "GET");
  assert.equal(requests[0].body, undefined);
  await tick();
  handlers.visibilitychange();
  assert(c.basic());
  assert(!c.enabled());
  c.record("open_menumoir");
  c.record("not a token");
  assert.equal(entries.size, 0);
  assert.deepEqual(
    requests.map((r) => r.body),
    [undefined, "page_view page_about via_search", "open_menumoir"],
  );
  for (const r of requests) {
    assert.equal(r.url, origin + "/_od/count");
    assert.equal(r.credentials, "omit");
    assert.equal(r.mode, "same-origin");
    assert.equal(r.cache, "no-store");
    assert.equal(r.referrerPolicy, "no-referrer");
    assert.equal(r.redirect, "error");
    assert.deepEqual(r.headers, {
      "X-OD-Count": r.method === "GET" ? "policy" : "2-auto",
    });
  }
  assert(c.setEnabled(true));
  assert.equal(requests.length, 3);
  c.record("open_menumoir");
  assert.match(
    requests[3].body,
    /open_menumoir session_start source_search landing_about active_day first_seen/,
  );
  c.setEnabled(false);
  assert(c.basic());
  assert(!c.enabled());
  assert(!entries.has("od.counts.days.v1"));
  c.clear();
  x.init().start();
  assert.equal(entries.get("od.basic.off.v2"), "1");
  assert.equal(requests.length, 4);
});
test("manual sharing, no raw URLs, no view repeated on switching tiers", async () => {
  const x = fixture();
  controlled(x, 403);
  const { requests, entries, c, init } = x;
  c.start();
  await tick();
  assert(!c.basic());
  assert(!c.setEnabled(true));
  assert(c.setBasic(true));
  c.record("fictional secret");
  c.record({});
  assert(c.setEnabled(true));
  init().start();
  assert.equal(requests.length, 3);
  assert.equal(requests[1].body, "page_view page_about via_search");
  assert.equal(requests[1].headers["X-OD-Count"], "2-basic");
  assert.equal(
    requests[2].body,
    "page_view page_about via_search session_start source_search landing_about active_day first_seen active_week active_month",
  );
  assert.equal(requests[2].headers["X-OD-Count"], "2-return");
  c.clear();
  init().start();
  assert.equal(entries.size, 1);
  assert.equal(requests.length, 3);
});
test("policy failure, pending withdrawal and queued locks fail closed", async () => {
  for (const status of [200, 403, 503, null]) {
    const x = fixture();
    if (status) controlled(x, status);
    x.c.start();
    await tick();
    assert(!x.c.basic());
    assert.equal(x.requests.length, 1);
  }
  const x = fixture();
  controlled(x);
  x.c.start();
  x.init().clear();
  await tick();
  assert(!x.c.basic());
  assert.equal(x.requests.length, 1);
  let run;
  x.w.navigator.locks = {
    request: async (_k, fn) => {
      run = fn;
    },
  };
  x.c.setBasic(true);
  x.c.setEnabled(true);
  x.c.record("open_menumoir");
  x.init().clear();
  run();
  x.init().start();
  assert.equal(x.requests.length, 2);
  assert.equal(x.entries.get("od.basic.off.v2"), "1");
});
test("new app, returning app, blocked mode and legacy consent are distinct", async () => {
  for (const product of ["hairstills", "menumoir"]) {
    const make = await productClient(product);
    const x = fixture(make, product);
    controlled(x);
    const { requests, entries, w, handlers } = x;
    x.c.start();
    assert(!x.c.basic());
    assert.equal(requests.length, 0);
    const fresh = make(
      { product, existing: () => false, allowed: () => true },
      w,
    );
    if (product === "menumoir") w.location.hash = "#log";
    fresh.start();
    await tick();
    fresh.record("workflow_complete");
    handlers.appinstalled({ isTrusted: true });
    assert.deepEqual(
      requests.map((r) => r.body),
      [undefined, "page_view via_search", "workflow_complete"],
    );
    assert.deepEqual([...entries], [["od.basic.v2", "auto"]]);
    fresh.clear();
    fresh.start();
    x.init().start();
    assert.equal(requests.length, 3);
    entries.clear();
    entries.set(
      "od.counts.v1",
      JSON.stringify({ yes: true, since: Date.now() }),
    );
    assert(x.init().enabled());
    x.init().setEnabled(false);
    assert(!x.init().enabled());
    assert(x.init().basic());
    x.init().clear();
    assert(!x.init().basic());
    entries.clear();
    entries.set("od.counts.v1", "bad");
    x.init().start();
    assert.equal(requests.length, 3);
  }
});
test("policy and automatic requests both require a recognized edge, basic grammar excludes all milestones", async () => {
  const { env, db } = database();
  for (const cf of [
    undefined,
    { country: "US" },
    { country: "US", regionCode: "WA" },
    { country: "DE", regionCode: "CA" },
    california,
  ]) {
    const req = new globalThis.Request(origin + "/_od/count", {
      headers: {
        "Sec-Fetch-Site": "same-origin",
        "X-OD-Count": "policy",
        "User-Agent": "Mozilla/5.0",
      },
    });
    req.cf = cf;
    const res = await worker.fetch(req, env);
    assert.equal(res.status, cf === california ? 204 : 403);
    assert.equal(res.headers.get("Cache-Control"), "no-store");
    assert.equal(
      await post(
        env,
        "page_view page_home via_other",
        { "X-OD-Count": "2-auto" },
        origin,
        cf,
      ),
      res.status,
    );
  }
  const n = (metric) =>
    db.prepare("SELECT n FROM totals WHERE metric=?").get(metric)?.n;
  assert.equal(n("received"), 1);
  assert.equal(n("page_view"), 1);
  assert.equal(n("country_US"), 1);
  assert.equal(n("active_day"), undefined);
  const app = "https://menumoir.weopendoers.org";
  for (const version of ["2-basic", "2-auto"]) {
    for (const bad of [
      "install_observed",
      "workflow_complete activated",
      "page_view via_search standalone",
      "feature_used adopted",
      "page_view via_other active_day first_seen",
      "page_view via_https://invalid",
      "workflow_failed secret",
      "page_view via_direct session_start source_direct",
    ]) {
      assert.equal(
        await post(env, bad, { "X-OD-Count": version }, app, california),
        400,
      );
    }
    assert.equal(
      await post(
        env,
        "page_view via_direct",
        { "X-OD-Count": version },
        app,
        california,
      ),
      204,
    );
  }
  assert.equal(
    db
      .prepare(
        "SELECT count(*) n FROM totals WHERE product='menumoir' AND metric LIKE 'country_%'",
      )
      .get().n,
    0,
  );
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
  c.setBasic(true);
  c.setEnabled(true);
  const store = w.localStorage.setItem;
  w.localStorage.setItem = (k, v) => {
    if (k === "od.counts.days.v1") init().clear();
    store(k, v);
  };
  c.start();
  assert(!init().enabled());
  assert.equal(entries.size + requests.length, 1);
  assert.equal(entries.get("od.basic.off.v2"), "1");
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
    c.setBasic(true);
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
      assert.equal(await post(env, r.body, r.headers, w.location.origin), 204);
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

test("the published choices and notice follow the website release switch", () => {
  const page = readFileSync("dist/privacy/index.html", "utf8");
  assert.match(page, /Google Search Console/);
  const enabled = process.env.PUBLIC_USAGE_COUNTS === "yes";
  const document = parse(page);
  for (const id of [
    "usage-counts",
    "return-counts",
    "counts-off",
    "usage-status",
  ]) {
    const matches = querySelectorAll(document, "#" + id);
    assert.equal(matches.length, enabled ? 1 : 0, id);
  }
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

test("an independent refusal survives automatic setup, a legacy downgrade and an in-flight grant", async () => {
  const product = "menumoir",
    make = await productClient(product);
  for (const flow of ["setup", "downgrade", "upgrade"]) {
    const x = fixture(make, product);
    controlled(x);
    const { w, entries, requests } = x;
    const c = make({ product, allowed: () => true, existing: () => false }, w);
    if (flow === "downgrade")
      entries.set(
        "od.counts.v1",
        JSON.stringify({ yes: true, since: Date.now() }),
      );
    if (flow === "upgrade") c.setBasic(true);
    const write = w.localStorage.setItem;
    let interrupted = false;
    w.localStorage.setItem = (k, v) => {
      if (
        k === (flow === "upgrade" ? "od.counts.v1" : "od.basic.v2") &&
        !interrupted
      ) {
        interrupted = true;
        x.init().clear();
      }
      write(k, v);
    };
    if (flow === "setup") c.start();
    else c.setEnabled(flow === "upgrade");
    x.init().start();
    await tick();
    assert(interrupted);
    assert(!x.init().basic());
    assert(!entries.has("od.counts.v1"));
    assert.equal(requests.length, 0);
  }
});
test("a pending check can be declined, a denied resume keeps withdrawal available", async () => {
  const x = fixture();
  controlled(x);
  x.c.start();
  assert(x.c.canDecline());
  x.c.clear();
  await tick();
  assert(!x.c.canDecline());
  assert.equal(x.requests.length, 1);
  const y = fixture();
  controlled(y);
  y.c.start();
  await tick();
  y.c.setEnabled(true);
  assert(y.c.enabled());
  y.w.document.visibilityState = "hidden";
  y.handlers.visibilitychange();
  controlled(y, 403);
  y.w.document.visibilityState = "visible";
  y.handlers.visibilitychange();
  await tick();
  assert(!y.c.enabled());
  assert(y.c.optedIn());
  assert(!y.c.basic());
  y.c.setEnabled(false);
  assert(!y.c.optedIn());
  assert.equal(y.requests.filter((r) => r.body).length, 1);
});
test("failed return storage never promotes the automatic default to explicit consent", async () => {
  const x = fixture();
  controlled(x);
  x.c.start();
  await tick();
  const write = x.w.localStorage.setItem;
  x.w.localStorage.setItem = (key, v) => {
    if (key === "od.counts.v1") throw Error("quota");
    write(key, v);
  };
  assert(!x.c.setEnabled(true));
  controlled(x, 403);
  const other = x.init();
  other.start();
  await tick();
  assert(!other.basic());
  assert.equal(x.requests.filter((r) => r.body).length, 1);
});

test("an event at expired regional eligibility is not replayed under a later choice", async (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2026, 11, 26) });
  const x = fixture();
  controlled(x);
  x.c.start();
  await tick();
  assert(x.c.basic());
  t.mock.timers.tick(301000);
  x.c.record("open_menumoir");
  const peer = x.init();
  peer.clear();
  peer.setBasic(true);
  await tick();
  assert.equal(
    x.requests.filter((r) => r.body?.includes("open_menumoir")).length,
    0,
  );
});
