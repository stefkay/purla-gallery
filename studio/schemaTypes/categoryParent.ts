import type {Reference, ValidationContext} from 'sanity'

// Sanity references normally target the published ID, even in a draft.
export function categoryDocumentIds(id?: string): string[] {
  if (!id) return []
  const publishedId = id.replace(/^drafts\./, '')
  return [publishedId, `drafts.${publishedId}`]
}

export async function validateCategoryParent(
  value: Reference | undefined,
  context: ValidationContext,
): Promise<true | string> {
  if (!value?._ref) return true
  const selfIds = categoryDocumentIds(context.document?._id)
  const parentIds = categoryDocumentIds(value._ref)
  if (parentIds.some((id) => selfIds.includes(id))) {
    return 'A category cannot be its own parent.'
  }

  try {
    // Check both published and draft relationships, not just the current view.
    const client = context
      .getClient({apiVersion: '2025-04-18'})
      .withConfig({perspective: 'raw', useCdn: false})
    const {parentHasParent, hasChildren} = await client.fetch<{
      parentHasParent: boolean
      hasChildren: boolean
    }>(
      `{
        "parentHasParent": count(*[_type == "category" && _id in $parentIds && defined(parent._ref)]) > 0,
        "hasChildren": count(*[_type == "category" && parent._ref in $selfIds]) > 0
      }`,
      {parentIds, selfIds},
    )
    if (parentHasParent) return 'Choose a top-level category.'
    if (hasChildren) return 'A category with subcategories cannot itself have a parent.'
    return true
  } catch {
    return 'Could not validate the category hierarchy. Try again before publishing.'
  }
}
