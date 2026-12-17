import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { evidence } from "./everyday";
import { resourceTopics } from "./site";

const common = z.object({
  title: z.string(),
  summary: z.string(),
  date: z.coerce.date(),
  draft: z.boolean().default(true),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  shareImage: z.union([z.string(), z.literal(false)]).optional(),
  shareImageAlt: z.string().optional(),
});
const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: common.extend({
    status: z.enum(["proposed", "in-progress", "completed"]),
    audience: z.array(z.string()),
    background: z.string(),
    problem: z.string(),
    aiApproach: z.string(),
    implementation: z.string(),
    outcomes: z.string(),
    lessonsLearned: z.string(),
    privacy: z.string(),
    resources: z.array(z.url()).default([]),
    publicCode: z.array(z.url()).default([]),
    photos: z
      .array(
        z.object({
          src: z.string(),
          alt: z.string(),
          publicationConsent: z.literal(true),
        }),
      )
      .default([]),
  }),
});
const blogs = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/blogs" }),
  schema: common.extend({
    author: z.string(),
    feedId: z.url().optional(),
    tags: z.array(z.string()).default([]),
    related: z.array(z.string()).default([]),
    cover: z
      .object({
        src: z.string(),
        alt: z.string(),
        width: z.number().int().positive().optional(),
        height: z.number().int().positive().optional(),
      })
      .optional(),
  }),
});
const resources = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/resources" }),
  schema: common.extend({
    kind: z.enum([
      "guide",
      "prompt",
      "tutorial",
      "workflow",
      "tool",
      "learning material",
    ]),
    audience: z.array(z.string()),
    useCase: z.string(),
    topic: z.enum(resourceTopics.map(({ id }) => id)).optional(),
    playbook: z
      .object({
        number: z.number().int().positive(),
        minutes: z.number().int().positive(),
        cost: z.string().min(1),
        level: z.enum(["Beginner", "Intermediate", "Advanced"]),
        evidence: z.enum(
          Object.keys(evidence) as [
            keyof typeof evidence,
            ...(keyof typeof evidence)[],
          ],
        ),
      })
      .optional(),
  }),
});
export const collections = { projects, blogs, resources };
