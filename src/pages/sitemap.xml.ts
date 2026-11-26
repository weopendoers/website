import type { APIRoute } from "astro";
import { pages, library, published, type Library } from "../editorial";
export const GET: APIRoute = async ({ site }) => {
  const collections = Object.keys(library) as Library[];
  const routes = [
    "/",
    ...Object.keys(pages).map((page) => `/${page}/`),
    ...collections.map((collection) => `/${collection}/`),
  ];
  for (const collection of collections) {
    for (const entry of await published(collection))
      routes.push(`/${collection}/${entry.id}/`);
  }
  const escape = (value: string) =>
    value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${routes.map((route) => `<url><loc>${escape(new URL(route, site).href)}</loc></url>`).join("")}</urlset>\n`,
    { headers: { "content-type": "application/xml" } },
  );
};
