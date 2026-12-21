import test from "node:test";
import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

const root = resolve("dist");
const wordmark =
  /<span class="brand-wordmark"[^>]*><span class="brand-open"[^>]*>Open<\/span>Doers<\/span>/;

test("all website layouts and product covers use the standard two-tone wordmark", async () => {
  let layouts = 0;
  let covers = 0;
  for (const file of await readdir(root, { recursive: true })) {
    if (!file.endsWith(".html")) continue;
    const html = await readFile(resolve(root, file), "utf8");
    if (!html.includes('class="masthead"')) continue;
    layouts++;
    const links = [...html.matchAll(/<a class="wordmark"[^>]*>(.*?)<\/a>/gs)];
    assert.equal(links.length, 2, file);
    for (const [, content] of links) {
      assert.match(content, /src="\/brand\/icon\.svg"/, file);
      assert.match(content, wordmark, file);
    }
    for (const [, signature] of html.matchAll(
      /<span class="signature"[^>]*>(.*?)<\/span>\s*<\/span>\s*<\/span>/gs,
    )) {
      covers++;
      assert.match(signature + "</span>", wordmark, file);
    }
  }
  assert.ok(layouts >= 12, "all public layouts should be tested");
  assert.equal(covers, 3, "home, Blogs, and EverydayAI product covers");
});
