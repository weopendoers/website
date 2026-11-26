import type { APIRoute } from "astro";
import { library, published } from "../../editorial";
import { site } from "../../site";
import { escapeXml } from "../../xml";

export const GET: APIRoute = async ({ site: origin }) => {
  const journal = escapeXml(new URL("/journal/", origin).href);
  const items = (await published("journal")).map(({ id, data }) => {
    const url = escapeXml(new URL(`/journal/${id}/`, origin).href);
    return `<item><title>${escapeXml(data.title)}</title><link>${url}</link><guid>${url}</guid><description>${escapeXml(data.summary)}</description><pubDate>${data.date.toUTCString()}</pubDate></item>`;
  });
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${escapeXml(site.name)} Journal</title><link>${journal}</link><description>${escapeXml(library.journal.intro)}</description><language>${site.language}</language>${items.join("")}</channel></rss>\n`,
    { headers: { "content-type": "application/rss+xml; charset=utf-8" } },
  );
};
