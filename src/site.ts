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
  founder: null as null | {
    name: string;
    biography: string;
    approved: boolean;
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
