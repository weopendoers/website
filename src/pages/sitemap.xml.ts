import type { APIRoute } from "astro";
import { publicPages } from "../editorial";
import { escapeXml } from "../xml";

export const GET: APIRoute = async ({ site }) => {
  const pages = await publicPages();
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${pages.map(({ url }) => `<url><loc>${escapeXml(new URL(url, site).href)}</loc></url>`).join("")}</urlset>\n`,
    { headers: { "content-type": "application/xml" } },
  );
};
