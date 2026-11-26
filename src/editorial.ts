import { getCollection } from "astro:content";
import { site, work } from "./site";
export const library = {
  projects: {
    title: "Projects",
    heading: "Projects in the field",
    intro:
      "A portfolio of practical AI work with people, small businesses, and community organizations.",
    empty:
      "Our first projects are still taking shape. Published case studies will show the problem, the method, the results, and enough detail for someone else to try it.",
    ideas: work,
  },
  journal: {
    title: "Journal",
    heading: "Field journal",
    intro:
      "Observations, experiments, and lessons from bringing AI into everyday life.",
    empty: "The first journal entry is in preparation.",
    ideas: [],
  },
  resources: {
    title: "Resources",
    heading: "A practical resource library",
    intro:
      "Find free guides, prompts, tutorials, reusable workflows, open-source tools, and learning materials by audience and use case.",
    empty:
      "The library is taking shape. Resources will say who they’re for, what you need, and how to check your results.",
    ideas: [],
  },
} as const;
export type Library = keyof typeof library;
export const published = async (collection: Library) =>
  (await getCollection(collection, ({ data }) => !data.draft)).sort(
    (a, b) => b.data.date.getTime() - a.data.date.getTime(),
  );
export const pages = {
  about: {
    title: "About",
    heading: "Why OpenDoers exists",
    intro: site.mission,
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
  },
  privacy: {
    title: "Privacy",
    heading: "Privacy",
    intro:
      "How this website handles information and how OpenDoers approaches participant privacy.",
  },
};
