import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemaTypes'

export default defineConfig({
  name: 'vridian',
  title: 'VRIDIAN',

  projectId: process.env.SANITY_STUDIO_PROJECT_ID!,
  dataset: process.env.SANITY_STUDIO_DATASET || 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('VRIDIAN')
          .items([
            S.listItem()
              .title('Site settings')
              .id('siteSettings')
              .child(S.document().schemaType('siteSettings').documentId('siteSettings')),
            S.divider(),
            S.documentTypeListItem('gig').title('Gigs'),
            S.documentTypeListItem('release').title('Releases'),
            S.documentTypeListItem('mix').title('Mixes'),
            S.documentTypeListItem('post').title('Posts'),
          ]),
    }),
    visionTool(),
  ],

  schema: { types: schemaTypes },
})
