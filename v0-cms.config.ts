import { z } from 'zod'
import { defineCollection, defineConfig } from 'v0-cms/config'

export default defineConfig({
  collections: {
    services: defineCollection({
      label: 'Service guides',
      body: false,
      titleField: 'title',
      schema: z.object({
        title: z.string(),
        office: z.string(),
        level: z.enum(['National', 'Local']),
        description: z.string(),
        action: z.string(),
        source: z.string().optional(),
      }),
    }),
  },
})
