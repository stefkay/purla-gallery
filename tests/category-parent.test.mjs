import assert from 'node:assert/strict';
import test from 'node:test';
import {
  categoryDocumentIds,
  validateCategoryParent,
} from '../studio/schemaTypes/categoryParent.ts';

const reference = { _ref: 'jewelry', _type: 'reference' };

function context(result) {
  return {
    document: { _id: 'drafts.stud' },
    getClient(options) {
      assert.equal(options.apiVersion, '2025-04-18');
      return {
        withConfig(config) {
          assert.deepEqual(config, { perspective: 'raw', useCdn: false });
          return {
            async fetch(query, params) {
              assert.match(query, /parent\._ref in \$selfIds/);
              assert.match(query, /_id in \$parentIds/);
              assert.deepEqual(params, {
                parentIds: ['jewelry', 'drafts.jewelry'],
                selfIds: ['stud', 'drafts.stud'],
              });
              if (result instanceof Error) throw result;
              return result;
            },
          };
        },
      };
    },
  };
}

test('published and draft IDs identify the same category', () => {
  assert.deepEqual(categoryDocumentIds('drafts.stud'), ['stud', 'drafts.stud']);
  assert.deepEqual(categoryDocumentIds('stud'), ['stud', 'drafts.stud']);
  assert.deepEqual(categoryDocumentIds(undefined), []);
});

test('parent is optional and a category cannot reference itself', async () => {
  const ctx = { document: { _id: 'drafts.stud' } };
  assert.equal(await validateCategoryParent(undefined, ctx), true);
  assert.match(await validateCategoryParent({ _ref: 'stud' }, ctx), /own parent/);
});

test('parent validation allows only two levels across published and draft relationships', async () => {
  assert.equal(
    await validateCategoryParent(
      reference,
      context({ parentHasParent: false, hasChildren: false })
    ),
    true
  );
  assert.match(
    await validateCategoryParent(reference, context({ parentHasParent: true, hasChildren: false })),
    /top-level/
  );
  assert.match(
    await validateCategoryParent(reference, context({ parentHasParent: false, hasChildren: true })),
    /cannot itself have a parent/
  );
  assert.match(
    await validateCategoryParent(reference, context(new Error('offline'))),
    /Could not validate/
  );
});
