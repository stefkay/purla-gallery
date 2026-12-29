import {defineType} from 'sanity'

export const homepageSettingsType = defineType({
  name: 'homepageSettings',
  title: 'Homepage',
  type: 'document',
  fields: [
    {
      name: 'heroTitle',
      title: 'Hero headline',
      description: 'Leave a language empty to use the default headline in that language.',
      type: 'object',
      fields: [
        {name: 'en', title: 'English', type: 'string', validation: (rule) => rule.max(90)},
        {name: 'bg', title: 'Bulgarian', type: 'string', validation: (rule) => rule.max(90)},
      ],
    },
    {
      name: 'heroDescription',
      title: 'Hero description',
      description: 'Short introduction. Leave a language empty to use its default text.',
      type: 'object',
      fields: [
        {name: 'en', title: 'English', type: 'text', rows: 3, validation: (rule) => rule.max(240)},
        {
          name: 'bg',
          title: 'Bulgarian',
          type: 'text',
          rows: 3,
          validation: (rule) => rule.max(240),
        },
      ],
    },
    {
      name: 'heroProduct',
      title: 'Hero piece',
      description: 'Optional: links the hero photo and caption to a published piece.',
      type: 'reference',
      to: [{type: 'product'}],
      weak: true,
    },
    {
      name: 'heroImage',
      title: 'Hero image',
      description:
        'Optional: upload an editorial photo. If a hero piece is selected, this replaces its main photo; otherwise it is unlinked. Leave both empty to use the newest piece.',
      type: 'image',
      options: {hotspot: true},
      fields: [
        {name: 'alt', title: 'Alt text', type: 'string', validation: (rule) => rule.required()},
      ],
    },
    {
      name: 'featuredProducts',
      title: 'Selected pieces',
      description:
        'Choose up to three pieces and drag to reorder. Leave empty to use the automatic selection.',
      type: 'array',
      of: [{type: 'reference', to: [{type: 'product'}], weak: true}],
      validation: (rule) => rule.unique().max(3),
    },
    {
      name: 'story',
      title: 'Behind the objects',
      description:
        'Optional section about the designer, materials or creative process. It appears only in languages with story text.',
      type: 'object',
      fields: [
        {
          name: 'title',
          title: 'Section heading',
          description: 'Leave empty to use the default heading for each language.',
          type: 'object',
          fields: [
            {name: 'en', title: 'English', type: 'string', validation: (rule) => rule.max(90)},
            {name: 'bg', title: 'Bulgarian', type: 'string', validation: (rule) => rule.max(90)},
          ],
        },
        {
          name: 'text',
          title: 'Story',
          description: 'One to three short paragraphs. Separate paragraphs with a blank line.',
          type: 'object',
          fields: [
            {
              name: 'en',
              title: 'English',
              type: 'text',
              rows: 6,
              validation: (rule) => rule.max(1200),
            },
            {
              name: 'bg',
              title: 'Bulgarian',
              type: 'text',
              rows: 6,
              validation: (rule) => rule.max(1200),
            },
          ],
        },
        {
          name: 'image',
          title: 'Story image',
          description: 'Optional: a photo of the studio, material or detail of a piece.',
          type: 'image',
          options: {hotspot: true},
          fields: [
            {name: 'alt', title: 'Alt text', type: 'string', validation: (rule) => rule.required()},
          ],
        },
      ],
    },
  ],
})
