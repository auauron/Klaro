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
        filipino: z.object({
          title: z.string(), office: z.string(), description: z.string(), action: z.string(),
          scope: z.string().optional(), eligibility: z.array(z.string()).optional(),
          requirements: z.array(z.string()).optional(), steps: z.array(z.string()).optional(), fees: z.string().optional(),
        }).optional(),
        scope: z.string().optional(),
        checked: z.string().optional(),
        eligibility: z.array(z.string()).optional(),
        requirements: z.array(z.string()).optional(),
        steps: z.array(z.string()).optional(),
        fees: z.string().optional(),
        original: z.string().optional(),
        sources: z.array(z.object({ label: z.string(), url: z.string() })).optional(),
      }),
    }),
  },
})
