import test from "node:test";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
import { access, readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve("dist");
const origin = "https://weopendoers.org";
const lookleaf = "/everyday-ai/lookleaf/";
const speaking = "/everyday-ai/meet-speakrally/";
const menumoir = "/everyday-ai/meet-menumoir/";
const sample = "https://menumoir.weopendoers.org/demo";
function staticFile(pathname) {
  return resolve(root, "." + decodeURIComponent(pathname));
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
  speaking,
  lookleaf,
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
    /Lookleaf.*SpeakRally.*Menumoir/,
  );
  assert.doesNotMatch(
    JSON.stringify(entries),
    /field-lab|\/resources\/|\/projects\/|<script/,
  );
});

test("retired pages and files are absent from the website and search index", async () => {
  const archiveRoute =
    /\/(?:projects|resources|discovery|starter-kit)(?:\/|["'#?])/;
  const archiveAsset =
    /(?:share\/(?:projects|resources|discovery|starter-kit)(?:--[^/]+)?\.png|print\/[^/]+\.pdf)$/;

  const retiredCopy =
    /AI Discovery|Starter Kit|Find a task to try|Host a session|Use the printable guide|Where could AI help you/i;
  const index = await readFile(resolve(root, "search-index.json"), "utf8");
  assert.doesNotMatch(index, archiveRoute);
  assert.doesNotMatch(index, retiredCopy);
  for (const [route, html] of pages) {
    assert.doesNotMatch(html, retiredCopy, route);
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

test("old Discovery and Starter Kit links bypass retained Pages assets", async () => {
  const redirects = (await readFile(resolve(root, "_redirects"), "utf8")).split(
    "\n",
  );
  for (const [path, target, card] of [
    ["/discovery", "/", "home"],
    ["/starter-kit", "/get-involved/", "get-involved"],
  ]) {
    assert.ok(pages.has(target));
    for (const suffix of ["", "/", "/index.html"]) {
      assert.ok(redirects.includes(`${path}${suffix} ${target} 302`));
    }
    await access(staticFile(`/share/${card}.png`));
    assert.ok(redirects.includes(`/share${path}.png /share/${card}.png 302`));
  }
  assert.ok(redirects.includes("/print/starter-kit.pdf /get-involved/ 302"));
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
    [...blogsRoutes, menumoir, speaking, lookleaf]
      .map((route) => origin + route)
      .sort(),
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

test("generated sharing cards are unique and use the expected PNG dimensions", async () => {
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

test("Menumoir leads with the app and keeps the sample in the article", () => {
  for (const route of ["/everyday-ai/", menumoir]) {
    const page = pages.get(route);
    const primary = page.indexOf('href="https://menumoir.weopendoers.org/"');
    assert.ok(primary >= 0, route);
    if (route === menumoir) {
      assert.ok(primary < page.indexOf('href="' + sample + '"'), route);
    } else {
      assert.ok(!page.includes(sample), route);
      assert.doesNotMatch(page, /Explore sample meals/);
      const links = [...page.matchAll(/<a\b[^>]*>.*?<\/a>/gs)]
        .map(([link]) => link)
        .filter((link) => link.includes(`href="${menumoir}"`));
      assert.equal(links.length, 2, route);
      assert.ok(primary < page.indexOf(links[0]), route);
      assert.match(links[0], /Read the article/);
      assert.match(links[1], /class="product-cover"/);
      assert.match(links[1], /preview\.webp/);
      for (const link of links) assert.doesNotMatch(link, /target="_blank"/);
    }
    assert.doesNotMatch(
      page,
      /menumoir[.]weopendoers[.]org\/vip|github[.]com\/weopendoers\/menumoir|Codex/,
    );
  }
});

test("the launch story uses stills and links to the guest journal", async () => {
  for (const route of ["/", "/blogs/", "/everyday-ai/", menumoir]) {
    const page = pages.get(route);
    assert.doesNotMatch(page, /<video\b|walkthrough/i);
    if (route !== menumoir)
      assert.ok(page.includes(`href="${menumoir}"`), route);
  }
  for (const ext of ["mp4", "vtt"]) {
    await assert.rejects(
      access(resolve(root, "media/menumoir/walkthrough." + ext)),
      { code: "ENOENT" },
    );
  }
  const story = pages.get(menumoir);
  assert.match(story, /og:type" content="article"/);
  assert.equal(story.match(/<figure\b/g)?.length, 5);
  assert.match(story, /90 days of fictional meals/);
  assert.match(story, /Reloading resets the sample/);
  assert.match(story, /44 measures/);
  assert.match(story, /Yummary/);
  assert.match(story, /New chats start with no journal data/);
  assert.match(story, /Automatic AI reports require separate approval/);
  assert.match(
    pages.get("/everyday-ai/"),
    /<p class="(?:lead|deck)"[^>]*>Your meals\. Your data\. Your rules\.<\/p>/,
  );
  assert.match(story, /<h2[^>]*>Your meals\. Your data\. Your rules\.<\/h2>/);
  assert.match(story, /A lifetime of meals, one day at a time/);
  assert.match(story, /Privacy Center/);
  assert.match(story, /Maximum Privacy/);
  assert.match(story, /Transparency/);
  assert.match(
    story,
    /href="https:\/\/menumoir\.weopendoers\.org\/privacy#verify"/,
  );
  assert.match(story, /encrypted files through your own Google Drive/);
  assert.match(story, /href="https:\/\/menumoir\.weopendoers\.org\/privacy"/);
  assert.doesNotMatch(story, /snack-comparison|Use key|Search past meals/);
});

test("the six Menumoir chapters include a local breakfast comparison", () => {
  const story = pages.get(menumoir);
  for (const id of [
    "log",
    "chat",
    "patterns",
    "sync",
    "privacy",
    "transparency",
  ]) {
    assert.ok(story.includes('href="#' + id + '"'));
    assert.ok(story.includes('id="' + id + '"'));
  }
  assert.equal(story.match(/<details name="logging"/g)?.length, 3);
  const example = story.match(/<fieldset[^>]*>(.*?)<\/fieldset>/s)?.[1];
  assert.equal(example.match(/type="checkbox"/g)?.length, 3);
  assert.match(story, /<output aria-live="polite"/);
  assert.match(story, /Fictional meals · No AI request/);
});

test("old sample links redirect to Menumoir without shipping a second app", async () => {
  const redirects = (await readFile(resolve(root, "_redirects"), "utf8")).split(
    "\n",
  );
  for (const suffix of ["", "/", ".html"]) {
    assert.ok(
      redirects.includes(`/demos/menumoir/demo${suffix} ${sample} 301`),
    );
  }
  await assert.rejects(access(resolve(root, "demos/menumoir")), {
    code: "ENOENT",
  });
  for (const html of pages.values())
    assert.doesNotMatch(html, /\/demos\/menumoir\//);
});

test("Menumoir media URLs change with the files they reference", async () => {
  for (const [file, routes] of [
    ["preview.webp", ["/", "/blogs/", "/everyday-ai/"]],
    ["poster.webp", [menumoir]],
    ["log-again.webp", [menumoir]],
    ["fiber.webp", [menumoir]],
    ["weekly.webp", [menumoir]],
    ["review.webp", [menumoir]],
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
  for (const [name, width, height] of [
    ["poster", 2880, 1620],
    ["preview", 1440, 810],
    ["log-again", 968, 1100],
    ["fiber", 1040, 1290],
    ["weekly", 1160, 1572],
    ["review", 992, 1170],
  ]) {
    const meta = await sharp(resolve(dir, name + ".webp")).metadata();
    assert.deepEqual([meta.width, meta.height], [width, height], name);
    if (name === "preview") continue;
    const tag = [...story.matchAll(/<img [^>]+>/g)].find(([html]) =>
      html.includes("/" + name + ".webp"),
    )?.[0];
    assert.ok(tag && /alt="[^"]+"/.test(tag), name);
  }
  assert.match(story, /id="image-viewer"/);
});

test("Menumoir keeps the complete by OpenDoers artwork", async () => {
  const logo = "/media/menumoir/menumoir-header.svg";
  const html = pages.get("/everyday-ai/");
  assert.ok(html.includes('src="' + logo + '"'));
  assert.ok(html.includes('alt="Menumoir by OpenDoers"'));
  assert.match(
    await readFile(staticFile(logo), "utf8"),
    /<title>Menumoir by OpenDoers<\/title>/,
  );
  // The lower line of the approved header includes a green sprout and credit.
  const { default: sharp } = await import("sharp");
  for (const [path, left, top, width, height] of [
    // Desktop Overview and mobile Trends each carry the full signature.
    ["/media/menumoir/poster.webp", 312, 206, 162, 20],
    ["/media/menumoir/preview.webp", 156, 103, 81, 10],
    ["/media/menumoir/poster.webp", 2296, 336, 136, 16],
    ["/media/menumoir/preview.webp", 1148, 168, 68, 8],
    ["/share/everyday-ai--meet-menumoir.png", 318, 570, 396, 52],
  ]) {
    const pixels = await sharp(staticFile(path))
      .extract({ left, top, width, height })
      .removeAlpha()
      .raw()
      .toBuffer();
    let green = 0;
    for (let i = 0; i < pixels.length; i += 3) {
      if (pixels[i + 1] - pixels[i] > 20 && pixels[i + 1] - pixels[i + 2] > 7)
        green++;
    }
    assert.ok(green > width * height * 0.08, path + " is missing the credit");
  }
});

test("Menumoir covers show the full journal navigation", async () => {
  const { default: sharp } = await import("sharp");
  // Check for visible lettering across the approved header in both sizes.
  const controls = {
    Overview: [728, 156],
    "Food log": [936, 138],
    Trends: [1124, 124],
    Yummary: [1296, 150],
    Goal: [1496, 92],
    Chat: [1638, 98],
    Sample: [1944, 122],
    Settings: [2098, 36],
  };
  for (const name of ["poster", "preview"]) {
    const header = sharp(
      resolve(root, "media/menumoir", name + ".webp"),
    ).resize(1440);
    // The space just below each toolbar should be clear of the sample reset banner.
    for (const [screen, left, top, width, height] of [
      ["desktop", 420, 138, 350, 19],
      ["phone", 1120, 194, 250, 9],
    ]) {
      const strip = await header
        .clone()
        .extract({ left, top, width, height })
        .greyscale()
        .raw()
        .toBuffer();
      assert.ok(
        strip.every((pixel) => pixel > 230),
        name + " has content in the " + screen + " banner area",
      );
    }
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

test("Menumoir carries the OpenDoers signature on covers", () => {
  for (const path of ["/", "/blogs/", "/everyday-ai/"]) {
    const html = pages.get(path);
    assert.equal(html.match(/class="product-cover"/g)?.length, 1);
    assert.match(
      html,
      /class="product-cover"[^>]*>\s*<img[^>]+preview\.webp[^>]*>\s*<span class="signature"[^>]*>\s*<img src="\/brand\/icon\.svg"/,
    );
  }
  assert.doesNotMatch(pages.get(menumoir), /class="product-cover"/);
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

test("the homepage links the three covers directly to their launch articles", () => {
  const home = pages.get("/");
  assert.match(home, /Discover what AI can do for your everyday life/);
  assert.match(home, /<footer[^>]*>[\s\S]*?id="founder"/);
  const band = home.match(
    /<section class="demo-band wrap"[^>]*>([\s\S]*?)<\/section>/,
  )[1];
  assert.equal((band.match(/EverydayAI/g) || []).length, 1);
  assert.doesNotMatch(band, /Open Menumoir|Open SpeakRally|Read the article/);
  assert.match(band, />Free speaking test practice</);
  assert.match(band, />Your private food journal</);
  assert.doesNotMatch(band, /Education ·|Health ·/);
  for (const path of [menumoir, speaking, lookleaf]) {
    assert.equal(band.split('href="' + path + '"').length, 2);
  }
  for (const path of ["/blogs/", "/everyday-ai/"]) {
    const text = decodeHtml(pages.get(path));
    assert.ok(text.includes("Lifestyle · Fashion"));
    assert.ok(text.includes("Education · Language learning"));
    assert.ok(text.includes("Health · Food & Nutrition"));
    assert.doesNotMatch(text, /EverydayAI · (Education|Health) ·/);
  }
  const daily = pages.get("/everyday-ai/");
  assert.doesNotMatch(daily, /<dt[^>]*>(Ask|Do|Check)<\/dt>/);
  assert.equal((daily.match(/>\s*Read the article\s*<span/g) || []).length, 3);
});
test("SpeakRally shares an animated cover and a reduced-motion alternative", async () => {
  for (const route of ["/", "/blogs/", "/everyday-ai/", speaking]) {
    const page = pages.get(route);
    assert.match(page, /prefers-reduced-motion: reduce/);
    assert.match(page, /speakrally\/motion\.svg/);
    assert.match(page, /speakrally\/cover\.svg/);
    assert.doesNotMatch(page, /Draft preview|AI.generated voice/i);
  }
  const title = "SpeakRally: Get ready for your speaking test";
  assert.ok(pages.get("/blogs/").includes(title));
  const article = pages.get(speaking);
  assert.ok(article.includes(title));
  assert.match(article, /question\.wav/);
  assert.match(article, /id="reviews"/);
  const motion = await readFile(
    staticFile("/media/speakrally/motion.svg"),
    "utf8",
  );
  assert.match(motion, /repeatCount="indefinite"/);
  assert.doesNotMatch(motion, /<script|<foreignObject/);
});
test("all pages have the publication year and an updatable current year", async () => {
  for (const html of [
    ...pages.values(),
    await readFile(resolve(root, "404.html"), "utf8"),
  ]) {
    assert.ok(
      html.includes(
        '© 2026–<span id="copyright-year">' +
          new Date().getUTCFullYear() +
          "</span> OpenDoers",
      ),
    );
  }
});

test("Lookleaf and SpeakRally keep their dates and order across articles, Blogs and RSS", async () => {
  const blogs = pages.get("/blogs/");
  const feed = await readFile(resolve(root, "blogs/rss.xml"), "utf8");
  for (const [path, date] of [
    [lookleaf, "2027-01-01"],
    [speaking, "2026-12-24"],
  ]) {
    const stamp = new Date(date + "T20:45:00Z");
    for (const html of [blogs, pages.get(path)])
      assert.ok(html.includes('datetime="' + stamp.toISOString() + '"'));
    const item = feed
      .split("<item>")
      .find((part) => part.includes("<link>" + origin + path + "</link>"));
    assert.ok(item.includes("<pubDate>" + stamp.toUTCString() + "</pubDate>"));
  }
  for (const text of [blogs, feed])
    assert.ok(text.indexOf(lookleaf) < text.indexOf(speaking));
  for (const route of ["/", "/blogs/", "/everyday-ai/"])
    assert.ok(pages.get(route).includes("/media/lookleaf/cover.svg"));
  assert.match(pages.get("/"), /Track your outfits with photos/);
  assert.doesNotMatch(pages.get(lookleaf), /Draft|localhost|127\.0\.0\.1/);
  assert.match(pages.get(lookleaf), /Choose what to track/);
});

test("Lookleaf displays the OpenDoers sprout and wordmark on its cover and sharing card", async () => {
  const { default: sharp } = await import("sharp");
  const path = "/media/lookleaf/cover.svg";
  const svg = await readFile(staticFile(path));
  const version = createHash("sha256").update(svg).digest("hex").slice(0, 8);
  for (const route of ["/", "/blogs/", "/everyday-ai/"]) {
    assert.ok(pages.get(route).includes(path + "?v=" + version), route);
  }
  const card = pages
    .get(lookleaf)
    .match(/<meta property="og:image" content="([^"]+)"/)[1];
  for (const image of [svg, staticFile(new URL(card).pathname)]) {
    const { data, info } = await sharp(image)
      .resize(800)
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    // Both halves of the signature must survive the social card's vertical crop.
    for (const [left, right] of [
      [52, 85],
      [90, 188],
    ]) {
      let ink = 0;
      for (let y = 0; y < 50; y++)
        for (let x = left; x < right; x++)
          if (data[(y * info.width + x) * info.channels] < 150) ink++;
      assert.ok(ink > 80, "Missing OpenDoers artwork at x=" + left);
    }
  }
});
