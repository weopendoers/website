import { everydayAIName } from "./site";

export const nutritionPath = "/everyday-ai/meet-menumoir/";
export const menumoirApp = "https://menumoir.weopendoers.org/";
export const menumoirDemo = menumoirApp + "demo";
export const menumoirPromise = "Your meals. Your data. Your rules.";
export const nutritionDate = new Date("2026-12-17T18:00:00Z");
export const nutritionMedia = "/media/menumoir";

export const menumoirPreview = {
  src: nutritionMedia + "/preview.webp?v=9841f058",
  alt: "Menumoir by OpenDoers showing a meal overview on desktop and 30-day fiber trends on mobile.",
  width: 1440,
  height: 810,
} as const;

export const featurePages = {
  "/everyday-ai/": {
    title: everydayAIName,
    summary:
      "Start a food journal in Menumoir or read how you can choose what to share with AI.",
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
