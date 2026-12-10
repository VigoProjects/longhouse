import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import { block } from "./content/blocks";

/** Landing pages built from blocks: src/content/pages/<slug>.yaml (home.yaml is "/"). */
const pages = defineCollection({
  loader: glob({ pattern: "**/*.yaml", base: "./src/content/pages" }),
  schema: z.object({
    /** Used for <title> and search results. */
    title: z.string(),
    metaTitle: z.string().optional(),
    description: z.string(),
    ogImage: z.string().optional(),
    noindex: z.boolean().default(false),
    blocks: z.array(block),
  }),
});

/**
 * Projects (the portfolio): src/content/projects/<slug>.md
 * A project always shows as a card. It gets its own page at /projects/<slug> only once it has
 * body text (write-up) — set `page: true` to publish it.
 */
const projects = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/projects" }),
  schema: z.object({
    title: z.string(),
    /** Optional <title> for search results (aim for ~60 characters, include the location). */
    metaTitle: z.string().optional(),
    /** One line shown on the card. */
    summary: z.string().optional(),
    /** e.g. "Hayfield" — leave out if the client prefers. */
    location: z.string().optional(),
    /** e.g. "Grade II listed", "Extension", "Restoration" */
    tags: z.array(z.string()).default([]),
    /** `position` sets which part of the photo stays in view when cropped for cards, e.g. "50% 20%" (CSS object-position). */
    image: z.object({ src: z.string(), alt: z.string(), position: z.string().optional() }).optional(),
    gallery: z.array(z.object({ src: z.string(), alt: z.string(), caption: z.string().optional() })).default([]),
    /** Headline numbers shown in a band under the title, e.g. { value: "44 days", label: "Project duration" }. */
    stats: z.array(z.object({ value: z.string(), label: z.string() })).default([]),
    /**
     * Client testimonial. Set `placeholder: true` while waiting for the real words: it then shows on
     * preview links only (clearly labelled), never on the live site.
     */
    testimonial: z
      .object({ quote: z.string(), name: z.string(), context: z.string().optional(), placeholder: z.boolean().default(false) })
      .optional(),
    /** Heading above the gallery on the project page. */
    galleryHeading: z.string().default("Gallery"),
    /** Key facts shown beside the title, e.g. { label: "Location", value: "Dove Holes" }. */
    facts: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
    /** Case-study build stages, shown in order with their photos. `body` is Markdown. */
    stages: z
      .array(
        z.object({
          title: z.string(),
          body: z.string(),
          images: z.array(z.object({ src: z.string(), alt: z.string(), caption: z.string().optional() })).default([]),
        }),
      )
      .default([]),
    /** Lower numbers show first. */
    order: z.number().default(100),
    /** Publish a full project page (needs a write-up in the body). */
    page: z.boolean().default(false),
    description: z.string().optional(),
  }),
});

export const collections = { pages, projects };
