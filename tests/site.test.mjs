import test from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve("dist");
const origin = "https://weopendoers.org";
const menumoir = "/everyday-ai/meet-menumoir/";
const sample = "/demos/menumoir/demo";
// Cloudflare Pages serves the standalone HTML file at its extensionless URL.
function staticFile(pathname) {
  return resolve(
    root,
    "." +
      (pathname === sample ? sample + ".html" : decodeURIComponent(pathname)),
  );
}
const introduction = "/blogs/introducing-opendoers/";
const htmlEntities = {
  amp: "&",
  apos: "'",
  gt: ">",
  lt: "<",
  quot: '"',
};
const decodeHtml = (value) =>
  value?.replace(/&(#\d+|#x[\da-f]+|amp|apos|gt|lt|quot);/gi, (_, entity) =>
    entity.startsWith("#")
      ? String.fromCodePoint(Number(entity.slice(1).replace(/^x/i, "0x")))
      : htmlEntities[entity],
  );
const primaryPages = [
  "/",
  "/about/",
  "/blogs/",
  "/get-involved/",
  "/contact/",
  "/privacy/",
  "/brand-usage/",
  "/everyday-ai/",
  menumoir,
  "/discovery/",
  "/starter-kit/",
];

const routes = (await readdir(root, { recursive: true }))
  .filter((file) => file.endsWith("/index.html") || file === "index.html")
  .filter((file) => file !== "search/index.html")
  .map((file) => "/" + file.slice(0, -"index.html".length));
const pages = new Map(
  await Promise.all(
    routes.map(async (route) => [
      route,
      await readFile(resolve(root, "." + route, "index.html"), "utf8"),
    ]),
  ),
);

test("main navigation and compact homepage founder link", () => {
  for (const [route, html] of pages) {
    const nav = html.match(
      /<nav[^>]*aria-label="Main navigation"[^>]*>(.*?)<\/nav>/s,
    )?.[1];
    assert.deepEqual(
      [...nav.matchAll(/href="([^"]+)"/g)].map((match) => match[1]),
      ["/everyday-ai/", "/blogs/", "/about/", "/get-involved/"],
      route,
    );
  }
  const founder = pages
    .get("/")
    .match(
      /<section[^>]*aria-labelledby="founder"[^>]*>(.*?)<\/section>/s,
    )?.[1];
  assert.match(founder, /zhengxiang-wang.webp/);
  assert.match(founder, /href="\/about\/#founder"/);
  assert.equal(
    founder
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim(),
    "Zhengxiang Wang Meet the founder →",
  );
});

test("header search indexes public content without a search landing page", async () => {
  const entries = JSON.parse(
    await readFile(resolve(root, "search-index.json"), "utf8"),
  );
  assert.deepEqual(entries.map((item) => item.url).sort(), [...routes].sort());
  assert.ok(!entries.some((item) => item.url === "/search/"));
  const redirect = await readFile(resolve(root, "search/index.html"), "utf8");
  assert.match(redirect, /http-equiv="refresh"/i);
  assert.match(redirect, /\/#search/);
  for (const html of pages.values()) {
    assert.match(html, /id="open-search"/);
    assert.doesNotMatch(html, /href="\/search\/"/);
  }
  assert.match(
    entries.find((item) => item.url === "/about/").text,
    /Zhengxiang Wang/,
  );
  assert.match(
    entries.find((item) => item.url === "/everyday-ai/").text,
    /peanut butter/,
  );
  assert.doesNotMatch(
    JSON.stringify(entries),
    /field-lab|\/resources\/|\/projects\/|<script/,
  );
});

test("archived libraries are absent from the website and its search index", async () => {
  const archiveRoute = /\/(?:projects|resources)(?:\/|["'#?])/;
  const archiveAsset =
    /(?:share\/(?:projects|resources)(?:--[^/]+)?\.png|print\/(?!starter-kit\.pdf$)[^/]+\.pdf)$/;

  for (const [route, html] of pages) {
    assert.doesNotMatch(route, archiveRoute);
    assert.doesNotMatch(html, archiveRoute, route);
    assert.doesNotMatch(
      html,
      />\s*(?:Our Work|Learn|Marketplace)\s*<\/a>/,
      route,
    );
  }
  assert.doesNotMatch(
    await readFile(resolve(root, "sitemap.xml"), "utf8"),
    archiveRoute,
  );
  assert.ok(
    !(await readdir(root, { recursive: true })).some((file) =>
      archiveAsset.test(file),
    ),
  );
  assert.match(pages.get("/everyday-ai/"), /<h1[^>]*>EverydayAI<\/h1>/);
});

test("published pages are indexable and have distinct, consistent search and sharing metadata", () => {
  for (const route of primaryPages) assert.ok(pages.has(route), route);
  const titles = new Set();
  const descriptions = new Set();
  for (const [route, html] of pages) {
    const url = origin + route;
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<main id="main"/);
    assert.equal([...html.matchAll(/<h1(?:\s|>)/g)].length, 1, route);
    assert.doesNotMatch(html, /<meta name="robots" content="[^"]*noindex/i);
    assert.deepEqual(
      [...html.matchAll(/<link rel="canonical" href="([^"]+)"/g)].map(
        ([, href]) => href,
      ),
      [url],
    );

    const title = decodeHtml(html.match(/<title>([^<]+)<\/title>/)?.[1]);
    const description = decodeHtml(
      html.match(/<meta name="description" content="([^"]+)"/)?.[1],
    );
    assert.ok(title?.includes("OpenDoers") && !titles.has(title), route);
    assert.ok(description && !descriptions.has(description), route);
    titles.add(title);
    descriptions.add(description);
    for (const [attribute, key, value] of [
      ["property", "og:title", title],
      ["property", "og:description", description],
      ["property", "og:url", url],
      ["property", "og:site_name", "OpenDoers"],
      [
        "name",
        "twitter:card",
        route === introduction ? "summary" : "summary_large_image",
      ],
      ["name", "twitter:title", title],
      ["name", "twitter:description", description],
    ]) {
      const tag = new RegExp(`<meta ${attribute}="${key}" content="([^"]*)"`);
      assert.equal(decodeHtml(html.match(tag)?.[1]), value, `${route} ${key}`);
    }
    const shareImage = html.match(
      /<meta property="og:image" content="([^"]+)"/,
    )?.[1];
    if (route === introduction) {
      assert.doesNotMatch(html, /(?:og|twitter):image/);
    } else {
      assert.ok(shareImage && new URL(shareImage).protocol === "https:", route);
      assert.ok(
        html.includes(`<meta name="twitter:image" content="${shareImage}"`),
      );
    }
    assert.match(html, /href="mailto:hello@weopendoers\.org"/);
    assert.doesNotMatch(html, /mailto:[^"]+@gmail\.com/);
  }
});

test("the homepage identifies the website, publisher, and square favicon", async () => {
  const home = pages.get("/");
  const scripts = [
    ...home.matchAll(/<script type="application\/ld\+json">(.+?)<\/script>/gs),
  ];
  assert.equal(scripts.length, 1);
  const graph = JSON.parse(scripts[0][1]);
  assert.equal(graph["@context"], "https://schema.org");
  const [website, organization] = graph["@graph"];
  assert.equal(website["@type"], "WebSite");
  assert.equal(organization["@type"], "Organization");
  for (const entity of [website, organization]) {
    assert.equal(entity.name, "OpenDoers");
    assert.equal(entity.alternateName, "WeOpenDoers");
    assert.equal(entity.url, origin + "/");
  }
  assert.equal(website.publisher["@id"], organization["@id"]);
  assert.equal(organization.email, "hello@weopendoers.org");
  assert.ok(organization.sameAs.includes("https://github.com/weopendoers"));
  assert.ok(
    organization.sameAs.includes(
      "https://www.linkedin.com/company/weopendoers",
    ),
  );
  for (const profile of organization.sameAs)
    assert.ok(home.includes(`href="${profile}"`));
  assert.equal(organization.logo, origin + "/brand/avatar.png");
  await access(resolve(root, "brand/avatar.png"));
  assert.match(
    home,
    /<link rel="icon" type="image\/png" sizes="64x64" href="\/brand\/favicon\.png"/,
  );
  const favicon = await readFile(resolve(root, "brand/favicon.png"));
  assert.equal(favicon.subarray(1, 4).toString(), "PNG");
  assert.equal(favicon.readUInt32BE(16), 64);
  assert.equal(favicon.readUInt32BE(20), 64);
});

test("public pages are linked from the homepage and internal links resolve", async () => {
  const reachable = new Set(["/"]);
  const visited = new Set();
  for (const route of reachable) {
    const html = pages.get(route);
    visited.add(route);
    for (const [, attribute, raw] of html.matchAll(/\b(href|src)="([^"]+)"/g)) {
      const target = new URL(raw, origin + route);
      if (target.origin !== origin) continue;
      const { pathname, hash } = target;
      if (attribute === "href" && pages.has(pathname)) {
        reachable.add(pathname);
        if (hash) {
          assert.ok(
            pages
              .get(pathname)
              .includes(`id="${decodeURIComponent(hash.slice(1))}"`),
            raw,
          );
        }
      } else {
        await access(staticFile(pathname));
      }
    }
  }
  assert.deepEqual([...visited].sort(), [...pages.keys()].sort());
});

test("the sitemap and RSS feed match the published routes and the error page is not indexable", async () => {
  const sitemap = await readFile(resolve(root, "sitemap.xml"), "utf8");
  assert.match(
    sitemap,
    /xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9"/,
  );
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    ([, url]) => url.replaceAll("&amp;", "&"),
  );
  assert.deepEqual(
    locations.sort(),
    routes.map((route) => origin + route).sort(),
  );

  const robots = await readFile(resolve(root, "robots.txt"), "utf8");
  assert.match(
    robots,
    /^User-agent: \*\nAllow: \/\nSitemap: https:\/\/weopendoers\.org\/sitemap\.xml\n$/,
  );
  const feed = await readFile(resolve(root, "blogs/rss.xml"), "utf8");
  const blogsRoutes = routes.filter(
    (route) => route.startsWith("/blogs/") && route !== "/blogs/",
  );
  const items = [...feed.matchAll(/<item>.*?<link>([^<]+)<\/link>/g)].map(
    ([, url]) => url.replaceAll("&amp;", "&"),
  );
  assert.deepEqual(
    items.sort(),
    [...blogsRoutes, menumoir].map((route) => origin + route).sort(),
  );
  assert.match(
    pages.get("/blogs/"),
    /<link rel="alternate" type="application\/rss\+xml"[^>]+href="\/blogs\/rss\.xml"/,
  );

  assert.match(
    feed,
    /<guid isPermaLink="false">https:\/\/weopendoers\.org\/journal\/why-im-starting-opendoers\/<\/guid>/,
  );
  const redirects = await readFile(resolve(root, "_redirects"), "utf8");
  assert.ok(redirects.includes("/journal/ /blogs/ 301"));
  assert.ok(redirects.includes("/journal/* /blogs/:splat 301"));
  for (const route of blogsRoutes) {
    assert.match(
      pages.get(route),
      /<meta property="og:type" content="article"/,
    );
  }
  const notFound = await readFile(resolve(root, "404.html"), "utf8");
  assert.match(notFound, /<meta name="robots" content="noindex"/);
  assert.doesNotMatch(notFound, /rel="canonical"/);
});

test("the OpenDoers introduction keeps its date and redirects and omits its sharing card", async () => {
  const article = pages.get(introduction);
  assert.ok(article);
  assert.match(
    article,
    /<h1>Introducing OpenDoers: Making AI Work for Everyone<\/h1>/,
  );
  assert.match(
    article,
    /<time datetime="2026-11-26T00:00:00\.000Z"[^>]*>November 26, 2026<\/time> · OpenDoers/,
  );
  assert.match(
    article,
    /src="\/images\/introducing-opendoers\.webp" alt="[^"]+" width="1600" height="900"/,
  );
  assert.doesNotMatch(article, /Download sharing card|Zhengxiang Wang/);
  assert.ok(
    pages.get("/blogs/").includes('href="/blogs/introducing-opendoers/"'),
  );
  const redirects = (await readFile(resolve(root, "_redirects"), "utf8")).split(
    "\n",
  );
  for (const oldRoute of [
    "/blogs/why-im-starting-opendoers/",
    "/journal/why-im-starting-opendoers/",
  ]) {
    assert.ok(!pages.has(oldRoute));
    assert.ok(redirects.includes(oldRoute + " " + introduction + " 301"));
    assert.ok(
      redirects.includes(oldRoute.slice(0, -1) + " " + introduction + " 301"),
    );
  }
  await assert.rejects(
    access(resolve(root, "share/blogs--introducing-opendoers.png")),
    { code: "ENOENT" },
  );
});

test("generated sharing cards are unique and printable resources link to PDF files", async () => {
  const cardUrls = new Set();
  for (const [route, html] of pages) {
    const card = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    if (route === introduction) continue;
    assert.ok(card, route);
    const { pathname } = new URL(card);
    if (pathname.startsWith("/share/")) {
      assert.ok(!cardUrls.has(card), card);
      cardUrls.add(card);
      const png = await readFile(resolve(root, "." + pathname));
      assert.equal(png.subarray(1, 4).toString(), "PNG");
      assert.equal(png.readUInt32BE(16), 2400);
      assert.equal(png.readUInt32BE(20), 1260);
      assert.match(html, /<meta property="og:image:width" content="2400"/);
      assert.match(html, /<meta property="og:image:height" content="1260"/);
    }
    if (html.includes("Download Playbook PDF") || route === "/starter-kit/") {
      const pdf = html.match(/href="(\/print\/[^"]+\.pdf)"/)?.[1];
      assert.ok(pdf, route);
      assert.match(
        (await readFile(resolve(root, "." + pdf))).subarray(0, 8).toString(),
        /^%PDF-/,
      );
    }
  }
  assert.ok(!cardUrls.has(origin + "/share/2027.png"));
});

test("external web links open in a separate tab and internal links stay in place", () => {
  for (const [route, html] of pages) {
    for (const [tag, href] of html.matchAll(
      /<a\b[^>]*\bhref="([^"]+)"[^>]*>/g,
    )) {
      const url = new URL(href, origin);
      const opensNewTab = /\btarget="_blank"/.test(tag);
      if (["http:", "https:"].includes(url.protocol) && url.origin !== origin) {
        assert.ok(opensNewTab, `${route} ${href}`);
        assert.match(tag, /\brel="noopener noreferrer"/);
      } else {
        assert.ok(!opensNewTab, `${route} ${href}`);
      }
    }
  }
});

test("the annual theme precedes the demo and paused pages stay private", async () => {
  const home = pages.get("/");
  assert.match(home, /The Year of Everyday AI[\s\S]*Menumoir/);
  const paused = /\/(?:2027|field-lab)\//;
  for (const html of pages.values()) assert.doesNotMatch(html, paused);
  assert.doesNotMatch(
    await readFile(resolve(root, "sitemap.xml"), "utf8"),
    paused,
  );
  for (const file of await readdir(root, { recursive: true }))
    assert.doesNotMatch("/" + file, paused);
});

test("inline links retain spaces between words in rendered prose", () => {
  for (const [route, html] of pages) {
    for (const [block] of html.matchAll(/<(p|dd)\b[^>]*>.*?<\/\1>/gs)) {
      assert.doesNotMatch(
        block,
        /[\p{L}\p{N}]<a\b|<\/a>[\p{L}\p{N}]|<\/a><a\b/u,
        route,
      );
    }
  }
});

test("Blogs links to the article without product actions", () => {
  const blogs = pages.get("/blogs/");
  assert.ok(blogs.includes('href="' + menumoir + '"'));
  assert.ok(!blogs.includes('href="' + sample + '"'));
  assert.ok(!blogs.includes('href="https://menumoir.weopendoers.org/"'));
  for (const route of ["/blogs/", menumoir]) {
    assert.doesNotMatch(pages.get(route), /Open Menumoir|Explore sample meals/);
  }
});

test("Menumoir keeps the app and sample distinct and explains AI setup", async () => {
  for (const route of ["/", "/everyday-ai/", menumoir]) {
    const page = pages.get(route);
    const primary = page.indexOf('href="https://menumoir.weopendoers.org/"');
    assert.ok(
      primary >= 0 && primary < page.indexOf('href="' + sample + '"'),
      route,
    );
    assert.doesNotMatch(
      page,
      /menumoir[.]weopendoers[.]org\/vip|github[.]com\/weopendoers\/menumoir|Codex/,
    );
  }
  const story = pages.get(menumoir);
  assert.match(
    story,
    /<track[^>]+kind="captions"[^>]+srclang="en"[^>]+walkthrough.vtt/,
  );
  const captions = await readFile(
    resolve(root, "media/menumoir/walkthrough.vtt"),
    "utf8",
  );
  assert.match(captions, /^WEBVTT/);
  assert.match(captions, /Menumoir by OpenDoers/);
  for (const step of [
    "Google Drive",
    "API key",
    "Use key",
    "Analyze",
    "Save entry",
  ]) {
    assert.ok(story.includes(step), step);
    assert.ok(captions.includes(step), step);
  }
  assert.match(captions, /00:01:00[.]000/);
  assert.match(captions, /menumoir.weopendoers.org/);
});

test("the product story has a single URL, accessible video and a working demo", async () => {
  const path = menumoir;
  for (const route of ["/", "/blogs/", "/everyday-ai/"]) {
    assert.ok(pages.get(route).includes(`href="${path}"`), route);
  }
  const html = pages.get(path);
  assert.match(html, /og:type" content="article"/);
  assert.doesNotMatch(html, /Video transcript|Try 90 days of fictional meals/);
  assert.match(html, /<video[^>]+controls/);
  assert.doesNotMatch(html, /<video[^>]+autoplay/);
  for (const [, file] of html.matchAll(
    /(?:src|srcset|poster|href)="(\/(?:media|demos)\/menumoir\/[^"]+)"/g,
  )) {
    await access(staticFile(new URL(file, origin).pathname));
  }
  const demo = await readFile(
    resolve(root, "demos/menumoir/demo.html"),
    "utf8",
  );
  assert.match(demo, /connect-src 'none'/);
  assert.match(demo, /noindex/);
});

test("Menumoir media URLs change with the files they reference", async () => {
  for (const [file, routes] of [
    ["preview.webp", ["/", "/blogs/", "/everyday-ai/"]],
    ["poster.webp", [menumoir]],
    ["walkthrough.mp4", [menumoir]],
    ["walkthrough.vtt", [menumoir]],
  ]) {
    const path = "/media/menumoir/" + file;
    const bytes = await readFile(staticFile(path));
    const version = createHash("sha256")
      .update(bytes)
      .digest("hex")
      .slice(0, 8);
    for (const route of routes) {
      assert.ok(
        pages.get(route).includes(path + "?v=" + version),
        route + " " + file,
      );
    }
  }
});

test("Menumoir uses high-resolution media for both layouts", async () => {
  const { default: sharp } = await import("sharp");
  const story = pages.get(menumoir);
  const dir = resolve(root, "media/menumoir");
  const minimumWidths = {
    poster: 2560,
    preview: 1440,
    four: 2560,
    trends: 2560,
    soup: 2560,
    "apple-snack": 1200,
    describe: 1200,
    estimate: 1200,
    phone: 780,
    "phone-soup": 780,
    "phone-trends": 780,
    "phone-reports": 780,
    "phone-goal": 780,
  };
  for (const [name, minWidth] of Object.entries(minimumWidths)) {
    const { width } = await sharp(resolve(dir, name + ".webp")).metadata();
    assert.ok(width >= minWidth, name);
    if (name !== "preview")
      assert.ok(story.includes("/" + name + ".webp"), name);
  }
  assert.match(story, /1:00/);
  assert.match(story, /instrumental music/);
  assert.match(story, /id="image-viewer"/);
});

test("snack choices match the journal and the published example totals", async () => {
  const { exampleEstimate, sampleMeals } =
    await import("../dist/demos/menumoir/fixtures.mjs");
  const story = pages.get(menumoir);
  const options = Array.from(
    story.matchAll(/<input[^>]*name="snack"[^>]*value="([^"]+)"/g),
    (match) => match[1],
  );
  assert.deepEqual(options, [
    "No snack",
    "Apple and peanut butter",
    "Hummus and carrots",
    "Orange and almonds",
  ]);
  const note = "I used 1 tbsp of peanut butter.";
  assert.ok(story.includes(note));
  assert.equal(exampleEstimate(note).name, options[1]);
  const date = "2026-12-17";
  const meals = sampleMeals(date).filter((m) => m.local.startsWith(date));
  const values = options.map((name, i) => {
    const extra = i ? exampleEstimate(name).nutrients : {};
    return ["kcal", "protein", "fiber"].map((key) =>
      meals.reduce((sum, m) => sum + m.nutrients[key], extra[key] ?? 0),
    );
  });
  assert.deepEqual(values, [
    [1470, 66, 34],
    [1660, 70, 39],
    [1635, 72, 40],
    [1695, 73, 41],
  ]);
});

test("Menumoir keeps the complete by OpenDoers artwork", async () => {
  const logo = "/media/menumoir/menumoir-header.svg";
  for (const route of ["/", "/everyday-ai/"]) {
    const html = pages.get(route);
    assert.ok(html.includes('src="' + logo + '"'));
    assert.ok(html.includes('alt="Menumoir by OpenDoers"'));
  }
  assert.match(
    await readFile(staticFile(logo), "utf8"),
    /<title>Menumoir by OpenDoers<\/title>/,
  );
  // The lower line of the approved header includes a green sprout and credit.
  const { default: sharp } = await import("sharp");
  for (const [path, left, top, width, height] of [
    ["/media/menumoir/poster.webp", 288, 214, 180, 22],
    ["/media/menumoir/preview.webp", 144, 107, 90, 11],
    ["/share/everyday-ai--meet-menumoir.png", 318, 570, 396, 52],
  ]) {
    const pixels = await sharp(staticFile(path))
      .extract({ left, top, width, height })
      .removeAlpha()
      .raw()
      .toBuffer();
    let green = 0;
    for (let i = 0; i < pixels.length; i += 3) {
      if (pixels[i + 1] - pixels[i] > 40 && pixels[i + 1] - pixels[i + 2] > 15)
        green++;
    }
    assert.ok(green > width * height * 0.08, path + " is missing the credit");
  }
});

test("Menumoir covers show the full journal navigation", async () => {
  const { default: sharp } = await import("sharp");
  // Check for visible lettering across the approved header in both sizes.
  const controls = {
    Overview: [606, 222],
    "Food log": [836, 174],
    Trends: [1062, 132],
    Yummary: [1264, 166],
    Goal: [1500, 110],
    Synced: [1680, 140],
    "Storage and AI": [1900, 232],
  };
  for (const name of ["poster", "preview"]) {
    const header = sharp(
      resolve(root, "media/menumoir", name + ".webp"),
    ).resize(1440);
    for (const [label, [x, width]] of Object.entries(controls)) {
      const pixels = await header
        .clone()
        .extract({ left: x / 2, top: 88, width: width / 2, height: 26 })
        .greyscale()
        .raw()
        .toBuffer();
      assert.ok(
        pixels.filter((value) => value < 180).length > pixels.length * 0.04,
        name + " is missing " + label,
      );
    }
  }
});

test("Menumoir carries the OpenDoers signature on covers and in the demo", async () => {
  for (const path of ["/", "/blogs/", "/everyday-ai/"]) {
    const html = pages.get(path);
    assert.equal(html.match(/class="product-cover"/g)?.length, 1);
    assert.match(
      html,
      /class="product-cover"[^>]*>\s*<img[^>]+preview\.webp[^>]*>\s*<span class="signature"[^>]*>\s*<img src="\/brand\/icon\.svg"/,
    );
  }
  assert.doesNotMatch(pages.get(menumoir), /class="product-cover"/);
  const demo = await readFile(
    resolve(root, "demos/menumoir/shared/app.mjs"),
    "utf8",
  );
  assert.ok(demo.includes('href="#daily" aria-label="Menumoir"'));
  assert.ok(
    demo.includes(
      'href="https://weopendoers.org/" target="_blank" rel="noopener noreferrer"',
    ),
  );
  assert.ok(demo.includes('src="./shared/opendoers.svg"'));
  assert.ok(demo.includes("Yummary"));
  assert.doesNotMatch(
    demo,
    /Daily Nutritions|workers[.]dev|localStorage|fetch\(/,
  );
});

test("only the current Menumoir story and sharing card are published", async () => {
  const retired = /daily-nutritions|everyday-ai(?:\/|--)menumoir\b/;
  for (const file of await readdir(root, { recursive: true })) {
    assert.doesNotMatch(file, retired);
    if (file === "_redirects" || /\.(html|xml|json)$/.test(file)) {
      assert.doesNotMatch(
        await readFile(resolve(root, file), "utf8"),
        retired,
        file,
      );
    }
  }
  const card = "/share/everyday-ai--meet-menumoir.png";
  assert.ok(
    pages
      .get(menumoir)
      .includes(`property="og:image" content="${origin}${card}"`),
  );
  await access(resolve(root, "." + card));
});
