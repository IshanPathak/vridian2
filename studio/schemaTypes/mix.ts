import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'mix',
  title: 'Mix',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'href', title: 'Link', type: 'url', validation: (r) => r.required() }),
    defineField({
      name: 'type',
      title: 'Kind',
      type: 'string',
      options: { list: ['DJ Set', 'Live Set', 'DJ Mix', 'Podcast', 'Radio'] },
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published',
      type: 'date',
      options: { dateFormat: 'DD MMMM YYYY' },
    }),
    defineField({ name: 'cover', title: 'Artwork', type: 'image', options: { hotspot: true } }),
  ],
  orderings: [
    { title: 'Newest first', name: 'dateDesc', by: [{ field: 'publishedAt', direction: 'desc' }] },
  ],
  preview: { select: { title: 'title', subtitle: 'type', media: 'cover' } },
})
