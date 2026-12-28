import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'
import {categoryTemplates} from './schemaTypes/categoryType'

export default defineConfig({
  name: 'default',
  title: 'Purla Gallery',

  projectId: '7moce2gk',
  dataset: 'production',

  plugins: [structureTool({structure: S => S.list().title('Content').items([
    S.listItem().singleton('homepageSettings'),
    S.listItem().title('Site settings').child(S.document().schemaType('siteSettings').documentId('siteSettings')),
    ...S.documentTypeListItems().filter(item => item.getId() !== 'siteSettings'),
  ])}), visionTool()],

  document: {singletons: ['homepageSettings']},

  schema: {
    types: schemaTypes,
    templates: (previous) => [...previous, ...categoryTemplates],
  },
})
