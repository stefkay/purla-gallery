import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

test('local WOFF2 sources and licenses exist, with no external font stylesheet in the document', () => {
  const document = readFileSync('src/pages/_document.tsx', 'utf8');
  const css = readFileSync('src/styles/fonts.css', 'utf8');
  assert.doesNotMatch(document + css, /fonts\.googleapis\.com|fonts\.gstatic\.com/);
  const fonts = [...css.matchAll(/url\('\/fonts\/v1\/([^']+\.woff2)'\)/g)].map((match) => match[1]);
  assert.equal(fonts.length, 7);
  for (const font of fonts) {
    const data = readFileSync(join('public/fonts/v1', font));
    assert.equal(data.subarray(0, 4).toString(), 'wOF2');
  }
  for (const name of ['DM-Sans', 'Cormorant-Garamond']) {
    assert.match(
      readFileSync('public/fonts/v1/' + name + '-OFL.txt', 'utf8'),
      /SIL OPEN FONT LICENSE/i
    );
  }
});
