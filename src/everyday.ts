import { everydayAIName } from "./site";

export const lookleafPath = "/everyday-ai/lookleaf/";
export const lookleafDate = new Date("2027-01-01T20:45:00Z");
export const lookleafTopic = "Lifestyle · Fashion";
export const lookleafSubtitle = "Remember what you wore";
export const lookleafApp = "https://lookleaf.weopendoers.org/";
export const lookleafArtwork = "/media/lookleaf/cover.svg";
export const lookleafCover = {
  src: lookleafArtwork + "?v=aa86487f",
  alt: "Lookleaf by OpenDoers. The Lookleaf logo on a soft green and cream background.",
  width: 1600,
  height: 900,
};
export const speakingPath = "/everyday-ai/meet-speakrally/";
export const speakingApp = "https://speakrally.weopendoers.org/";
export const speakingDate = new Date("2026-12-24T20:45:00Z");
export const speakingSubtitle = "Get ready for your speaking test";
export const speakingTopic = "Education · Language learning";
export const nutritionTopic = "Health · Food & Nutrition";
export const nutritionPath = "/everyday-ai/meet-menumoir/";
export const menumoirApp = "https://menumoir.weopendoers.org/";
export const menumoirDemo = menumoirApp + "demo";
export const menumoirPromise = "Your meals. Your data. Your rules.";
export const nutritionDate = new Date("2026-12-17T18:00:00Z");
export const nutritionMedia = "/media/menumoir";

export const featurePages = {
  "/everyday-ai/": {
    title: everydayAIName,
    summary: "Explore practical ways to use AI in everyday life.",
    section: everydayAIName,
  },
  [lookleafPath]: {
    title: "Lookleaf: " + lookleafSubtitle,
    summary:
      "Keep a private outfit journal. Find past looks by date, compare outfits with AI and track trends you define.",
    section: everydayAIName,
  },
  [speakingPath]: {
    title: "SpeakRally: " + speakingSubtitle,
    summary:
      "Practice for free in your browser. Answer the same question twice and compare recordings. No download or sign-up.",
    section: everydayAIName,
  },
  [nutritionPath]: {
    title: "Meet Menumoir",
    summary:
      menumoirPromise +
      " An open-source, encrypted food journal. Ask AI about one meal without sharing your entire food history.",
    section: everydayAIName,
  },
} as const;
