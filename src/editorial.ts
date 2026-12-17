import { getCollection } from "astro:content";
import { site } from "./site";
import {
  featurePages,
  nutritionDate,
  nutritionMedia,
  nutritionPath,
} from "./everyday";
export const library = {
  projects: {
    title: "Our Work",
    heading: "Our work",
    intro:
      "Explore the everyday problems OpenDoers plans to investigate and the practical AI workflows we publish as the work takes shape.",
    empty:
      "Our first projects are still taking shape. Published case studies will show the problem, the method, the results, and enough detail for someone else to try it.",
  },
  blogs: {
    title: "Blogs",
    heading: "Blogs",
    intro:
      "Observations, experiments, and lessons from bringing AI into everyday life.",
    empty: "The first blog post is in preparation.",
  },
  resources: {
    title: "Learn",
    heading: "Learn by trying a task",
    intro:
      "Try practical AI workflows for everyday life, small business, learning, and community work. Each Playbook shows what to check and how much evidence we have.",
    empty:
      "The library is taking shape. Resources will say who they’re for, what you need, and how to check your results.",
  },
} as const;
export type Library = keyof typeof library;

// Keep archived libraries available in source for future editorial use.
export const publicLibraries: readonly Library[] = ["blogs"];
export const published = async (collection: Library) =>
  (await getCollection(collection, ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
// Launch stories live at their canonical EverydayAI URLs, including in RSS.
export async function blogIndex() {
  const articles = (await published("blogs")).map(({ id, data }) => ({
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
    feedId: undefined,
    cover: {
      src: nutritionMedia + "/preview.webp",
      alt: "Daily Nutritions showing a meal overview on desktop and nutrition trends on mobile.",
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
      "Start with a question, a problem you notice, or something you’d like to make easier. You don’t need to be an AI expert.",
  },
  contact: {
    title: "Contact",
    heading: "Contact OpenDoers",
    intro:
      "OpenDoers is an independent community initiative based in the San Francisco Bay Area.",
    description:
      "Contact OpenDoers to share an everyday problem, propose a Bay Area community partnership, or ask about contributing to our work.",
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
          ? "food log meals diet nutrition calories protein fiber nutrient estimates health summaries goals photos Codex coding agent video demo"
          : "",
    })),
  ];
  for (const collection of publicLibraries) {
    const section =
      collection === "resources" ? "Playbooks" : library[collection].title;
    pagesOnSite.push({
      url: `/${collection}/`,
      title: library[collection].title,
      summary: library[collection].intro,
      section,
      keywords: library[collection].heading,
    });
    for (const { id, data, body } of await published(collection)) {
      pagesOnSite.push({
        url: `/${collection}/${id}/`,
        title: data.title,
        summary: data.summary,
        section,
        keywords: body ?? "",
        shareImage: data.shareImage,
      });
    }
  }
  return pagesOnSite;
}
