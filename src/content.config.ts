import { glob } from 'astro/loaders'
import { z } from 'astro/zod'
import { defineCollection } from 'astro:content'

// Each section is one editable markdown file. `order` controls position on the
// single page; `nav` is the menu label, `id` is the in-page anchor target.
const sections = defineCollection({
  loader: glob({ pattern: '**/[^_]*.md', base: './src/content/sections' }),
  schema: z.object({
    order: z.number(),
    nav: z.string(),
    id: z.string(),
    title: z.string(),
    lead: z.string().optional(),
  }),
})

export const collections = { sections }
