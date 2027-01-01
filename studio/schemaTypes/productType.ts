import {defineType} from 'sanity'
import {imageAltFields} from './imageAltFields'

export const productType = defineType({
  name: 'product',
  type: 'document',
  title: 'Product',
  fields: [
    {
      name: 'name',
      title: 'Name',
      description: 'Internal name for finding this product in Studio.',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      type: 'slug',
      title: 'Slug',
      description: 'Generate once from the English title. Keep this URL stable after publishing.',
      options: {
        source: 'title.en',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'title',
      title: 'Title',
      description:
        'Visible product name and automatic SEO title. Describe the actual piece clearly in both languages.',
      type: 'object',
      fields: [
        {
          name: 'en',
          type: 'string',
          title: 'Title (English)',
          validation: (Rule) => Rule.required(),
        },
        {
          name: 'bg',
          type: 'string',
          title: 'Title (Bulgarian)',
          validation: (Rule) => Rule.required(),
        },
      ],
    },
    {
      name: 'description',
      title: 'Description',
      description:
        'Write a distinct, factual description in both languages: material, form, color, finish and relevant details. Used for automatic search descriptions.',
      type: 'object',
      fields: [
        {
          name: 'en',
          type: 'text',
          title: 'Description (English)',
          validation: (rule) => rule.required().warning('Add a real English description.'),
        },
        {
          name: 'bg',
          type: 'text',
          title: 'Description (Bulgarian)',
          validation: (rule) => rule.required().warning('Add a real Bulgarian description.'),
        },
      ],
    },
    {
      name: 'priceEur',
      title: 'Price (EUR)',
      description:
        'Optional catalog price in euro, independent of language. Enter an amount such as 29.90. If blank on an older piece, its previous EUR amount remains effective.',
      type: 'number',
      validation: (rule) => rule.min(0).precision(2),
    },
    {
      // Retain the old object so Sanity recognizes existing records. No BGN
      // value is shown or required; an existing EUR amount is a reference only.
      name: 'price',
      title: 'Previous EUR price (read-only)',
      description:
        'Copy the existing EUR amount to Price (EUR) above if you want to adopt the new field. Clearing the new field restores the previous EUR amount.',
      type: 'object',
      readOnly: true,
      hidden: ({document}) => {
        const previous = document?.price
        return (
          (document?.priceEur !== undefined && document?.priceEur !== null) ||
          !previous ||
          typeof previous !== 'object' ||
          !('en' in previous) ||
          typeof previous.en !== 'number'
        )
      },
      fields: [
        {name: 'en', type: 'number', title: 'Previous EUR amount', readOnly: true},
        {name: 'bg', type: 'number', title: 'Legacy BGN amount', hidden: true, readOnly: true},
      ],
    },
    {
      name: 'thumbnail',
      title: 'Thumbnail',
      type: 'image',
      fields: imageAltFields(),
    },
    {
      name: 'images',
      title: 'Images',
      type: 'array',
      of: [
        {
          type: 'image',
          fields: imageAltFields(),
        },
      ],
      validation: (Rule) => Rule.required().min(1),
    },
    {
      name: 'category',
      title: 'Category',
      description:
        'Choose an existing category or create one in Studio. Only categories with published gallery pieces appear publicly.',
      type: 'reference',
      to: [{type: 'category'}],
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
    },
    {
      name: 'size',
      title: 'Size',
      type: 'string',
    },
    {
      name: 'materials',
      title: 'Materials',
      type: 'array',
      of: [{type: 'string'}],
      options: {layout: 'tags'},
    },
    {
      name: 'availability',
      title: 'Availability',
      type: 'string',
      options: {
        list: [
          {title: 'In Stock', value: 'in_stock'},
          {title: 'Pre-order', value: 'preorder'},
          {title: 'Out of Stock', value: 'out_of_stock'},
        ],
        layout: 'radio',
      },
      initialValue: 'in_stock',
    },
    {
      name: 'productNumber',
      title: 'Product Number (PRL)',
      type: 'string',
      description:
        'Human-readable unique identifier for labeling products (e.g., PRL-001). Use a different reference for each model.',
      validation: (Rule) =>
        Rule.required().regex(/^PRL-\d+$/, {
          name: 'prl-format',
          invert: false,
        }),
    },
    {
      name: 'metaTitle',
      title: 'SEO Meta Title (optional)',
      description:
        'Leave blank to use the product title in that language + the current brand. Override only when a distinct search title is useful.',
      type: 'object',
      fields: [
        {
          name: 'en',
          type: 'string',
          title: 'Meta Title (English)',
          validation: (rule) =>
            rule.max(70).warning('Consider a shorter, descriptive title for search previews.'),
        },
        {
          name: 'bg',
          type: 'string',
          title: 'Meta Title (Bulgarian)',
          validation: (rule) =>
            rule.max(70).warning('Consider a shorter, descriptive title for search previews.'),
        },
      ],
    },
    {
      name: 'metaDescription',
      title: 'SEO Meta Description (optional)',
      description:
        'Leave blank to use the visible description in the same language. Avoid copying another piece or making unverified claims.',
      type: 'object',
      fields: [
        {
          name: 'en',
          type: 'text',
          rows: 3,
          title: 'Meta Description (English)',
          validation: (rule) =>
            rule.max(170).warning('Consider a concise, useful summary for search previews.'),
        },
        {
          name: 'bg',
          type: 'text',
          rows: 3,
          title: 'Meta Description (Bulgarian)',
          validation: (rule) =>
            rule.max(170).warning('Consider a concise, useful summary for search previews.'),
        },
      ],
    },
  ],
})
