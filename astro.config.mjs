import { indexPages } from "./scripts/index-pages.mjs";
import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { externalMarkdownLinks, siteOrigin } from "./src/links.mjs";
export default defineConfig({
  site: siteOrigin,
  integrations: [
    { name: "site-search", hooks: { "astro:build:done": indexPages } },
  ],
  markdown: { processor: satteri({ hastPlugins: [externalMarkdownLinks] }) },
  redirects: { "/search/": "/#search" },
  trailingSlash: "always",
  output: "static",
});
