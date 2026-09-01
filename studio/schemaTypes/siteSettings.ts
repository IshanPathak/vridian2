import { defineField, defineType } from 'sanity'

export default defineType({
  name: 'siteSettings',
  title: 'Site settings',
  type: 'document',
  fields: [
    defineField({ name: 'name', title: 'Artist name', type: 'string', initialValue: 'VRIDIAN' }),
    defineField({ name: 'realName', title: 'Real name', type: 'string' }),
    defineField({ name: 'city', title: 'City', type: 'string' }),
    defineField({ name: 'bio', title: 'Bio', type: 'text', rows: 5 }),
    defineField({ name: 'email', title: 'General email', type: 'string' }),
    defineField({ name: 'booking', title: 'Bookings email', type: 'string' }),

    defineField({
      name: 'links',
      title: 'Links',
      type: 'object',
      options: { collapsible: true, collapsed: false },
      fields: [
        { name: 'fanlink', type: 'url', title: 'Fanlink' },
        { name: 'linktree', type: 'url', title: 'Linktree' },
        { name: 'soundcloud', type: 'url', title: 'SoundCloud' },
        { name: 'beatport', type: 'url', title: 'Beatport' },
        { name: 'ra', type: 'url', title: 'Resident Advisor' },
        { name: 'spotify', type: 'url', title: 'Spotify' },
        { name: 'bandcamp', type: 'url', title: 'Bandcamp' },
        { name: 'instagram', type: 'url', title: 'Instagram' },
      ],
    }),

    defineField({
      name: 'socialLinks',
      title: 'Social row (footer)',
      description: 'Order here is the order shown on the site.',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', type: 'string', title: 'Label' },
            { name: 'href', type: 'url', title: 'URL' },
          ],
          preview: { select: { title: 'label', subtitle: 'href' } },
        },
      ],
    }),
  ],
  preview: { prepare: () => ({ title: 'Site settings' }) },
})
