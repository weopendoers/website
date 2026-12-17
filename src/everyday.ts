import { campaign } from "./campaign";
import { everydayAIName } from "./site";

export const nutritionPath = "/everyday-ai/daily-nutritions/";
export const nutritionDate = new Date("2026-12-17T18:00:00Z");
export const nutritionMedia = "/media/daily-nutritions";

export const featurePages = {
  "/everyday-ai/": {
    title: everydayAIName,
    summary:
      "Try practical AI tools and workflows for tasks you do in everyday life.",
    section: everydayAIName,
  },
  [nutritionPath]: {
    title: "Meet Daily Nutritions",
    summary:
      "What did you eat yesterday? Follow one snack from a simple description to a month of nutrition trends in an AI-assisted food journal.",
    section: everydayAIName,
  },
  "/2027/": {
    title: campaign.title,
    summary:
      "OpenDoers’ 2027 invitation to try AI on one real task and share what you learn.",
    section: "Everyday AI · 2027",
  },
  "/discovery/": {
    title: "AI Discovery",
    summary:
      "Find a practical AI starting point based on what you want to make easier.",
    section: "Start with a task",
  },
  "/field-lab/": {
    title: "Field Lab",
    summary:
      "Explore the questions OpenDoers wants to investigate and how we will judge the results.",
    section: "OpenDoers Field Lab",
  },
  "/starter-kit/": {
    title: "OpenDoers Starter Kit",
    summary:
      "Plan a small local learning session and document what happens with a printable kit.",
    section: "Community",
  },
  "/search/": {
    title: "Search OpenDoers",
    summary: "Find EverydayAI examples, blog posts, and OpenDoers pages.",
    section: "Find a page",
  },
} as const;

export const evidence = {
  proposed: {
    label: "Proposed",
    detail: "We supply a worked example and checks you can try.",
  },
  tested: {
    label: "Tested",
    detail: "OpenDoers documented a test and its results.",
  },
  "field-tested": {
    label: "Field-tested",
    detail: "The approach was tested on a real task in its intended setting.",
  },
  replicated: {
    label: "Replicated",
    detail: "Someone independent reproduced the result.",
  },
  sustained: {
    label: "Sustained",
    detail: "Follow-up showed the approach was still useful over time.",
  },
} as const;

export const examples = [
  { topic: "everyday-life", slug: "turn-a-notice-into-a-checklist" },
  { topic: "small-business", slug: "draft-a-customer-faq" },
  { topic: "learning", slug: "check-an-ai-explanation" },
  { topic: "community", slug: "make-an-event-checklist" },
] as const;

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

export const fieldQuestions = [
  {
    id: "public-information",
    number: 1,
    title: "Can AI make public information easier to act on?",
    plan: "Compare a usual read-through with an AI-assisted checklist. Count missed actions, invented details, and time spent checking.",
  },
  {
    id: "small-business",
    number: 2,
    title: "Can a small business answer common customer questions faster?",
    plan: "Try drafting answers from public business information. Compare staff editing time and factual corrections with the usual process.",
  },
  {
    id: "first-website",
    number: 3,
    title: "Can a beginner build and maintain a simple website with AI?",
    plan: "Use a shared brief and check whether the site works, whether the person can update it, and where they need help.",
  },
  {
    id: "community-admin",
    number: 4,
    title: "Can AI reduce routine work for community organizers?",
    plan: "Compare the usual and AI-assisted ways to prepare an event checklist using public details. Include the organizer’s review time.",
  },
  {
    id: "language-access",
    number: 5,
    title: "Can AI help people read public information in another language?",
    plan: "Ask fluent reviewers to check whether names, deadlines, and actions survive translation. Record what needs human review.",
  },
  {
    id: "repeat-use",
    number: 6,
    title: "Which workflows are still useful a month later?",
    plan: "Ask willing participants about repeat use, compare free and paid options where relevant, and record when people stop using a tool and why.",
  },
] as const;

export function emailLink(email: string, subject: string, body: string) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
