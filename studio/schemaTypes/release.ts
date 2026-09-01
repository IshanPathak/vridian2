import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'release',
  title: 'Release',
  type: 'document',
  fields: [
    defineField({ name: 'title', title: 'Title', type: 'string', validation: (r) => r.required() }),
    defineField({
      name: 'releaseDate',
      title: 'Release date',
      type: 'date',
      options: { dateFormat: 'DD MMMM YYYY' },
      validation: (r) => r.required(),
      description: 'Drives the order and the year shown on the site.',
    }),
    defineField({
      name: 'type',
      title: 'Format',
      type: 'string',
      options: { list: ['Track', 'Single', 'EP', 'Vinyl EP', 'Album', 'Remix', 'Compilation'] },
      validation: (r) => r.required(),
    }),
    defineField({ name: 'label', title: 'Label', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'collab', title: 'With', type: 'string', description: 'e.g. w/ Olt Voct' }),
    defineField({ name: 'url', title: 'Listen link', type: 'url' }),
    defineField({ name: 'cover', title: 'Cover art', type: 'image', options: { hotspot: true } }),
  ],
  orderings: [
    {
      title: 'Release date, newest first',
      name: 'dateDesc',
      by: [{ field: 'releaseDate', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', label: 'label', date: 'releaseDate', media: 'cover' },
    prepare: ({ title, label, date, media }) => ({
      title,
      subtitle: [label, date?.slice(0, 4)].filter(Boolean).join(' · '),
      media,
    }),
  },
})
