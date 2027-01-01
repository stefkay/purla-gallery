import {defineField} from 'sanity'

// Keep the existing string field so previously published images need no migration.
export function imageAltFields() {
  return [
    defineField({
      name: 'alt',
      title: 'Alt text (English)',
      description:
        'Describe what is actually visible in this photo, including the angle or detail if relevant. Keep existing values and correct them as needed.',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'altBg',
      title: 'Alt text (Bulgarian)',
      description:
        'Describe the same photograph naturally in Bulgarian. Existing alt text is used if this is empty.',
      type: 'string',
      validation: (rule) =>
        rule.required().warning('Add Bulgarian alt text for the Bulgarian gallery.'),
    }),
  ]
}
