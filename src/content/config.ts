import { defineCollection, z } from 'astro:content';

const publications = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    authors: z.string(),
    venue: z.string(),
    // Shown next to the year, e.g. "CVPR"
    short: z.string(),
    year: z.number(),
    selected: z.boolean().optional().default(false),
    paperurl: z.string().optional(),
    slides: z.string().optional(),
    poster: z.string().optional(),
    code: z.string().optional(),
    demo: z.string().optional(),
    project: z.string().optional(),
    // Orders papers within a year; only the year is shown.
    date: z.coerce.date().optional(),
    // In public/images, 16:10 (640 x 400): it fills its frame
    teaser: z.string().optional(),
    bibtex: z.string().optional(),
  }),
});

const portfolio = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    // Newest first in the portfolio; set this to place a card as if it had another date
    sort_as: z.coerce.date().optional(),
    kind: z.enum(['tool', 'explainer', 'quest']),
    label: z.string().optional(),
    // Cut-out logo in public/images/logos (without .webp) and the colour behind it
    logo: z.string().optional(),
    tint: z.string().optional(),
    site: z.string().optional(),
    github: z.string().optional(),
    languages: z.union([z.array(z.string()), z.string()]).transform((val) =>
      Array.isArray(val) ? val : [val]
    ).optional().default([]),
    thumb: z.string().optional(),
    twitter_summary: z.string().optional(),
    // Picture in link previews, instead of the profile photo
    share_image: z.string().optional(),
    kaggle: z.string().optional(),
    colab: z.string().optional(),
    // Hugging Face: a live demo (Space) and a model card
    hf_demo: z.string().optional(),
    hf_model: z.string().optional(),
    download: z.string().optional(),
    // Table of contents: true or false to decide, else only long pages have one (src/post.mjs)
    toc: z.boolean().optional(),
  }),
});

const posts = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()).optional().default([]),
    categories: z.union([z.array(z.string()), z.string()]).transform((val) =>
      Array.isArray(val) ? val : [val]
    ).optional().default([]),
    category: z.string().optional(),
    author: z.string().optional(),
    venue: z.string().optional(),
    paperurl: z.string().optional(),
    thumb: z.string().optional(),
    year: z.number().optional(),
  }),
});

export const collections = { publications, portfolio, posts };
