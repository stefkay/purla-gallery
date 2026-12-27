import {defineField, defineType} from 'sanity'
import {categoryDocumentIds, validateCategoryParent} from './categoryParent'

export const categoryType = defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'title',
      title: 'Title',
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
    defineField({
      name: 'parent',
      title: 'Parent category',
      type: 'reference',
      to: [{type: 'category'}],
      description:
        'Leave empty for a main category. Select a main category to create a subcategory.',
      options: {
        filter: ({document}) => ({
          filter: '!defined(parent._ref) && !(_id in $selfIds)',
          params: {selfIds: categoryDocumentIds(document?._id)},
        }),
        disableNew: true,
      },
      validation: (Rule) => Rule.custom(validateCategoryParent),
    }),
    {
      name: 'sortOrder',
      title: 'Gallery order',
      description: 'Lower numbers come first in the public gallery. Leave empty to use 0.',
      type: 'number',
      validation: (Rule) => Rule.integer().min(0),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: {
        source: 'title.en',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    },
  ],
  preview: {
    select: {title: 'title.en', subtitle: 'title.bg', name: 'name'},
    prepare: ({title, subtitle, name}) => ({title: title || name, subtitle}),
  },
})

// Optional starting values only. Editors still create and publish documents;
// existing categories, including their IDs and slugs, remain unchanged.
export const categoryTemplates = [
  {
    id: 'category-jewelry',
    title: 'Category — Jewelry',
    schemaType: 'category',
    value: {
      name: 'Jewelry',
      title: {en: 'Jewelry', bg: 'Бижута'},
      slug: {_type: 'slug', current: 'jewelry'},
      sortOrder: 10,
    },
  },
  {
    id: 'category-furniture',
    title: 'Category — Furniture',
    schemaType: 'category',
    value: {
      name: 'Furniture',
      title: {en: 'Furniture', bg: 'Мебели'},
      slug: {_type: 'slug', current: 'furniture'},
      sortOrder: 20,
    },
  },
  {
    id: 'category-accessories',
    title: 'Category — Accessories',
    schemaType: 'category',
    value: {
      name: 'Accessories',
      title: {en: 'Accessories', bg: 'Аксесоари'},
      slug: {_type: 'slug', current: 'accessories'},
      sortOrder: 30,
    },
  },
]
