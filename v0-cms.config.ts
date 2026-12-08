import { defineCollection, defineConfig } from 'v0-cms/config'
import { serviceSchema } from './lib/service-schema'

export default defineConfig({
  collections: {
    services: defineCollection({
      label: 'Service guides',
      body: false,
      titleField: 'title',
      schema: serviceSchema,
    }),
  },
})
