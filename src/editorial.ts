import { getCollection } from "astro:content";
import { site } from "./site";
import {
  featurePages,
  nutritionDate,
  nutritionMedia,
  nutritionPath,
} from "./everyday";
export const library = {
  blogs: {
    title: "Blogs",
    heading: "Blogs",
    intro:
      "Observations, experiments, and lessons from bringing AI into everyday life.",
  },
} as const;
export const published = async () =>
  (await getCollection("blogs", ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
// Launch stories live at their canonical EverydayAI URLs, including in RSS.
export async function blogIndex() {
  const articles = (await published()).map(({ id, data }) => ({
    url: `/blogs/${id}/`,
    title: data.title,
    summary: data.summary,
    date: data.date,
    feedId: "feedId" in data ? data.feedId : undefined,
    cover: "cover" in data ? data.cover : undefined,
  }));
  articles.push({
    url: nutritionPath,
    ...featurePages[nutritionPath],
    date: nutritionDate,
    // Keep the original GUID so subscribers see this as an update.
    feedId: "https://weopendoers.org/everyday-ai/daily-nutritions/",
    cover: {
      src: nutritionMedia + "/preview.webp",
      alt: "Menumoir showing a meal overview on desktop and nutrition trends on mobile.",
      width: 1440,
      height: 810,
    },
  });
  return articles.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export const pages = {
  about: {
    title: "About",
    heading: "Why OpenDoers exists",
    intro: site.mission,
    description:
      "Learn why OpenDoers started in the San Francisco Bay Area and how this independent initiative approaches practical AI, community work, and sharing.",
  },
  "get-involved": {
    title: "Get Involved",
    heading: "Get involved",
    intro:
      "Share a task, try an example, suggest a fix, or use the Starter Kit.",
  },
  contact: {
    title: "Contact",
    heading: "Contact OpenDoers",
    intro:
      "OpenDoers is an independent community initiative based in the San Francisco Bay Area.",
    description:
      "Email OpenDoers with a question, a correction, or an everyday task.",
  },
  "brand-usage": {
    title: "Brand Usage",
    heading: "Using the OpenDoers brand",
    intro:
      "Use the official sprout and wordmark when referring to OpenDoers. Keep the initiative’s identity clear in print and online.",
  },
  privacy: {
    title: "Privacy",
    heading: "Privacy",
    intro:
      "How this website handles information and how OpenDoers approaches participant privacy.",
  },
};

type PublicPage = {
  url: string;
  title: string;
  summary: string;
  section: string;
  keywords: string;
  shareImage?: string | false;
};

export async function publicPages() {
  const pagesOnSite: PublicPage[] = [
    {
      url: "/",
      title: site.tagline,
      summary: site.mission,
      section: site.name,
      keywords: "OpenDoers WeOpenDoers Bay Area",
    },
    ...Object.entries(pages).map(([slug, page]) => ({
      url: `/${slug}/`,
      title: page.title,
      summary: "description" in page ? page.description : page.intro,
      section: site.name,
      keywords: page.heading,
    })),
    ...Object.entries(featurePages).map(([url, page]) => ({
      url,
      ...page,
      keywords:
        url === nutritionPath
          ? "food log meals diet nutrition calories protein fiber nutrient estimates Yummary health summaries goals photos Codex coding agent video demo"
          : "",
    })),
  ];
  pagesOnSite.push({
    url: "/blogs/",
    title: library.blogs.title,
    summary: library.blogs.intro,
    section: "Blogs",
    keywords: "",
  });
  for (const { id, data } of await published()) {
    pagesOnSite.push({
      url: `/blogs/${id}/`,
      title: data.title,
      summary: data.summary,
      section: "Blogs",
      keywords: data.tags.join(" "),
      shareImage: data.shareImage,
    });
  }
  return pagesOnSite;
}
