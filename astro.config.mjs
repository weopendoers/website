import { defineConfig } from "astro/config";
import { satteri } from "@astrojs/markdown-satteri";
import { externalMarkdownLinks, siteOrigin } from "./src/links.mjs";
export default defineConfig({
  site: siteOrigin,
  markdown: { processor: satteri({ hastPlugins: [externalMarkdownLinks] }) },
  trailingSlash: "always",
  output: "static",
});
