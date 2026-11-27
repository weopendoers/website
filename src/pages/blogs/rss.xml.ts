import type { APIRoute } from "astro";
import { library, published } from "../../editorial";
import { site } from "../../site";
import { escapeXml } from "../../xml";

export const GET: APIRoute = async ({ site: origin }) => {
  const indexUrl = escapeXml(new URL("/blogs/", origin).href);
  const items = (await published("blogs")).map(({ id, data }) => {
    const url = escapeXml(new URL(`/blogs/${id}/`, origin).href);
    const guid =
      "feedId" in data && data.feedId
        ? `<guid isPermaLink="false">${escapeXml(data.feedId)}</guid>`
        : `<guid>${url}</guid>`;
    return `<item><title>${escapeXml(data.title)}</title><link>${url}</link>${guid}<description>${escapeXml(data.summary)}</description><pubDate>${data.date.toUTCString()}</pubDate></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${escapeXml(site.name)} Blogs</title><link>${indexUrl}</link><description>${escapeXml(library.blogs.intro)}</description><language>${site.language}</language>${items.join("")}</channel></rss>\n`,
    { headers: { "content-type": "application/rss+xml; charset=utf-8" } },
  );
};
