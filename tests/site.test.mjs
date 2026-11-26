import test from "node:test";
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve("dist");
const pages = [
  "",
  "about/",
  "projects/",
  "journal/",
  "resources/",
  "get-involved/",
  "contact/",
  "privacy/",
];

test("all primary routes have English content, unique titles and production canonical URLs", async () => {
  const titles = new Set();
  for (const page of pages) {
    const html = await readFile(resolve(root, page, "index.html"), "utf8");
    assert.match(html, /<html lang="en"/);
    assert.match(html, /<main id="main"/);
    assert.ok(html.includes(`https://weopendoers.org/${page}"`));
    const contactLinks =
      html.match(/href="mailto:hello@weopendoers\.org"/g) ?? [];
    assert.equal(contactLinks.length, page === "contact/" ? 2 : 1);
    assert.doesNotMatch(html, /mailto:[^"]+@gmail\.com/);
    const title = html.match(/<title>(.*?)<\/title>/)?.[1];
    assert.ok(title && !titles.has(title), title);
    titles.add(title);
    for (const [, path] of html.matchAll(/(?:href|src)="(\/[^"#]*)/g)) {
      if (!path.startsWith("//")) await access(resolve(root, "." + path));
    }
  }
});

test("unapproved founder essay stays out of the sitemap and site", async () => {
  await assert.rejects(
    access(resolve(root, "journal/why-im-starting-opendoers")),
  );
  const sitemap = await readFile(resolve(root, "sitemap.xml"), "utf8");
  assert.doesNotMatch(sitemap, /why-im-starting-opendoers/);
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, pages.length);
  assert.match(
    await readFile(resolve(root, "404.html"), "utf8"),
    /content="noindex"/,
  );
});
