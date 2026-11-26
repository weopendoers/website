import { getCollection } from "astro:content";
import { site } from "./site";
export const library = {
  projects: {
    title: "Projects",
    heading: "Projects in the field",
    intro:
      "Explore the everyday problems OpenDoers plans to investigate and the practical AI workflows we publish as the work takes shape.",
    empty:
      "Our first projects are still taking shape. Published case studies will show the problem, the method, the results, and enough detail for someone else to try it.",
  },
  journal: {
    title: "Journal",
    heading: "Field journal",
    intro:
      "Observations, experiments, and lessons from bringing AI into everyday life.",
    empty: "The first journal entry is in preparation.",
  },
  resources: {
    title: "Resources",
    heading: "A practical resource library",
    intro:
      "Explore practical AI tasks for everyday life, small business, learning, and community work.",
    empty:
      "The library is taking shape. Resources will say who they’re for, what you need, and how to check your results.",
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
  privacy: {
    title: "Privacy",
    heading: "Privacy",
    intro:
      "How this website handles information and how OpenDoers approaches participant privacy.",
  },
};
