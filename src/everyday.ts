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
  "/discovery/": {
    title: "AI Discovery",
    summary:
      "Find a practical AI starting point based on what you want to make easier.",
    section: "Start with a task",
  },
  "/starter-kit/": {
    title: "OpenDoers Starter Kit",
    summary:
      "Plan a small local learning session and document what happens with a printable kit.",
    section: "Community",
  },
} as const;

export const goals = [
  {
    id: "understand",
    title: "Understand a document or notice",
    tip: "Start with a short public passage. Ask for actions, dates, and missing details, then check each item against the source.",
  },
  {
    id: "repeat",
    title: "Simplify something I do often",
    tip: "Pick one repeatable step. Write down how you do it today, then compare time, corrections, and effort after trying AI.",
  },
  {
    id: "learn",
    title: "Learn a concept or skill",
    tip: "Ask for one example you can check yourself. Try a second example on your own to see what you retained.",
  },
  {
    id: "compare",
    title: "Compare options",
    tip: "Give the assistant the facts and criteria you already have. Ask it to organize the tradeoffs and flag missing facts. Verify the final choice yourself.",
  },
] as const;

export const startingPoints = [
  {
    id: "first",
    label: "This is my first try",
    tip: "Start with the practice input and check the expected result before using your own material.",
  },
  {
    id: "some",
    label: "I’ve tried AI before",
    tip: "Run the same task with and without AI. Count corrections as part of the work.",
  },
  {
    id: "often",
    label: "I use AI regularly",
    tip: "Save the steps, checks, and limitations so another person can repeat the task.",
  },
] as const;
