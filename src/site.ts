export const github = "https://github.com/weopendoers";

export const site = {
  name: "OpenDoers",
  alternateName: "WeOpenDoers",
  language: "en",
  tagline: "Making AI work for everyone.",
  mission: "Helping everyone use and benefit from AI in their everyday lives.",
  vision:
    "A world where everyone can actively participate in the AI era and share in its benefits.",
  contact: { email: "hello@weopendoers.org", verified: true },
  socials: [
    { label: "GitHub", url: github },
    { label: "LinkedIn", url: "https://www.linkedin.com/company/weopendoers" },
  ],
  founder: {
    name: "Zhengxiang Wang",
    website: "https://www.zhengxiang-wang.me/",
    portrait: {
      src: "/images/zhengxiang-wang.webp",
      alt: "Zhengxiang Wang by the ocean",
      width: 480,
      height: 688,
    },
    approved: true,
    summary:
      "Zhengxiang Wang founded OpenDoers to help people learn what AI can do, apply it to everyday problems, and share what works.",
    biography: [
      "Zhengxiang earned a PhD in Computational Linguistics from Stony Brook University. His research examines how people and AI systems work together on tasks such as assessing writing and using conversation to identify what someone is pointing to in an image. In industry, he has worked on bringing AI to customer-facing products, including search, recommendations, and speech understanding.",
      "That background shapes how OpenDoers works. Start with a task that matters to someone, check whether AI helps, and publish enough detail that someone else can try the same approach. We’re starting with everyday needs in the San Francisco Bay Area.",
    ],
  },
};
export const everydayAIName = "EverydayAI";

export const navigation = [
  ["About", "/about/"],
  [everydayAIName, "/everyday-ai/"],
  ["Blogs", "/blogs/"],
  ["Get Involved", "/get-involved/"],
];
export const values = [
  ["Learn", "Make practical AI knowledge accessible to everyone."],
  ["Do", "Apply AI to real-world problems and create meaningful improvements."],
  [
    "Share",
    "Share knowledge, experiences, and solutions so that others can benefit.",
  ],
];
export const work = [
  "AI for everyday life",
  "AI for small businesses",
  "AI for community organizations",
  "AI literacy and practical learning",
  "Reusable AI tools and workflows",
];

export const resourceTopics = [
  {
    id: "everyday-life",
    title: "Everyday life",
    description:
      "Try making a checklist from a public notice or planning a routine task.",
  },
  {
    id: "small-business",
    title: "Small business",
    description:
      "Try drafting a customer FAQ using information you already make public.",
  },
  {
    id: "learning",
    title: "Learning",
    description:
      "Try asking for a different explanation of a concept and checking it against a trusted source.",
  },
  {
    id: "community",
    title: "Community",
    description:
      "Try turning a public event announcement into a short checklist for attendees.",
  },
] as const;
