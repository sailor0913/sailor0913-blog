import { defineCollection, z } from 'astro:content';

const blog = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string(),
    description: z.string().default(''),
    pubDate: z.date(),
    updatedDate: z.date().optional(),
    tags: z.array(z.string()).default([]),
    cover: z.string().optional(),
    trip: z.object({
      name: z.string(),
      month: z.string(),
      days: z.number(),
      km: z.number(),
      art: z.string(),
      night: z.string().optional(),
      alt: z.string(),
      stops: z.array(z.string()).min(1),
    }).optional(),
  }),
});

const microcircle = defineCollection({
  type: 'data',
  schema: z.array(z.object({
    content: z.string(),
    // Times are local to the writer. Do not shift them in a UTC build environment.
    pubDate: z.string().regex(/^\d{4}-\d\d-\d\d \d\d:\d\d$/),
    article: z.string().optional(),
  })),
});

export const collections = { blog, microcircle };
