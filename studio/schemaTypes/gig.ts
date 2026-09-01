import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'gig',
  title: 'Gig',
  type: 'document',
  fields: [
    defineField({
      name: 'date',
      title: 'Date',
      type: 'date',
      options: { dateFormat: 'DD MMMM YYYY' },
      validation: (r) => r.required(),
      description: 'Upcoming / past is worked out from this date — there is nothing to tick.',
    }),
    defineField({
      name: 'artists',
      title: 'Lineup',
      type: 'string',
      validation: (r) => r.required(),
      description: 'e.g. VRIDIAN × SOIRI × NICHOLAS',
    }),
    defineField({ name: 'venue', title: 'Venue', type: 'string', validation: (r) => r.required() }),
    defineField({ name: 'city', title: 'City', type: 'string' }),
    defineField({ name: 'time', title: 'Start time', type: 'string', description: 'e.g. 21:00' }),
    defineField({ name: 'ticketUrl', title: 'Ticket link', type: 'url' }),
    defineField({
      name: 'brand',
      title: 'Which page',
      type: 'string',
      initialValue: 'vridian',
      options: {
        list: [
          { title: 'VRIDIAN', value: 'vridian' },
          { title: "Don't Feed The Animals", value: 'dfta' },
          { title: 'Both', value: 'both' },
        ],
        layout: 'radio',
      },
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'posters',
      title: 'Posters',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'image', type: 'image', title: 'Image', options: { hotspot: true } },
            {
              name: 'kind',
              type: 'string',
              title: 'Kind',
              options: {
                list: ['Poster', 'Flyer', 'IG Post', 'IG Story', 'Event Cover', 'District'],
              },
            },
            { name: 'lead', type: 'boolean', title: 'Lead poster', initialValue: false },
          ],
          preview: { select: { title: 'kind', media: 'image' } },
        },
      ],
    }),
  ],
  orderings: [
    { title: 'Date, newest first', name: 'dateDesc', by: [{ field: 'date', direction: 'desc' }] },
  ],
  preview: {
    select: { title: 'artists', date: 'date', venue: 'venue', media: 'posters.0.image' },
    prepare: ({ title, date, venue, media }) => ({
      title,
      subtitle: [date, venue].filter(Boolean).join(' · '),
      media,
    }),
  },
})
