import assert from 'node:assert/strict';
import test from 'node:test';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { useContactSelection } from '../src/hooks/useContactSelection.ts';

const pieces = [{ _id: 'stud', title: 'Stud earrings' }];

// Use the actual hook with differing initial router snapshots. The same
// selection/disabled state drives the Contact form and conditional widget.
function InitialContact({ routerReady, queryPiece }) {
  const { ready, piece, unknownPiece } = useContactSelection(pieces, routerReady, queryPiece);
  const disabled = !ready || unknownPiece;
  return createElement(
    'fieldset',
    { disabled },
    piece && createElement('p', null, piece.title),
    unknownPiece && createElement('p', null, 'Unknown piece'),
    !disabled && createElement('div', null, 'Turnstile')
  );
}

test('Contact initial server markup ignores router readiness and query until hydration', () => {
  const server = renderToString(createElement(InitialContact, { routerReady: false }));
  assert.match(server, /disabled=""/);
  assert.doesNotMatch(server, /Turnstile|Stud earrings|Unknown piece/);
  for (const routerReady of [false, true]) {
    for (const queryPiece of [undefined, 'stud', 'missing', ['stud', 'missing']]) {
      assert.equal(
        renderToString(createElement(InitialContact, { routerReady, queryPiece })),
        server
      );
    }
  }
});
