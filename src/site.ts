export const site = {
  name: "OpenDoers",
  language: "en",
  tagline: "Making AI work for everyone.",
  mission: "Helping everyone use and benefit from AI in their everyday lives.",
  vision:
    "A world where everyone can actively participate in the AI era and share in its benefits.",
  github: "https://github.com/weopendoers",
  contact: { email: "hello@weopendoers.org", verified: false },
  socials: [] as { label: string; url: string }[],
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
      "Zhengxiang is a PhD candidate at Stony Brook University. His research examines how people and AI systems work together on tasks such as assessing writing and using conversation to identify what someone is pointing to in an image. In industry, he has worked on bringing AI to customer-facing products, including search, recommendations, and speech understanding.",
      "That background shapes how OpenDoers works. Start with a task that matters to someone, check whether AI helps, and publish enough detail that someone else can try the same approach. We’re starting with everyday needs in the San Francisco Bay Area.",
    ],
  },
};
export const navigation = [
  ["About", "/about/"],
  ["Projects", "/projects/"],
  ["Journal", "/journal/"],
  ["Resources", "/resources/"],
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
