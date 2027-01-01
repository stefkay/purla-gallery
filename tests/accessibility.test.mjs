import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/theme.css', import.meta.url), 'utf8');
const readTokens = (styles) =>
  Object.fromEntries(
    [...styles.matchAll(/--color-([\w-]+):\s*(\d+) (\d+) (\d+);/g)].map(([, key, ...rgb]) => [
      key,
      rgb.map(Number),
    ])
  );
const light = readTokens(css.split('.dark {')[0]);
const dark = { ...light, ...readTokens(css.split('.dark {')[1]) };

function luminance(rgb) {
  const [r, g, b] = rgb.map((value) => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test('light and dark text tokens meet WCAG AA normal-text contrast on theme surfaces', () => {
  for (const [theme, tokens] of Object.entries({ light, dark })) {
    for (const text of ['text', 'text-secondary']) {
      for (const surface of ['bg', 'bg-secondary', 'bg-tertiary']) {
        assert.ok(
          contrast(tokens[text], tokens[surface]) >= 4.5,
          `${theme}: ${text} on ${surface}`
        );
      }
    }
  }
});

test('interactive control borders contrast with both adjacent surfaces in each theme', () => {
  for (const [theme, tokens] of Object.entries({ light, dark })) {
    for (const surface of ['bg', 'bg-secondary']) {
      assert.ok(contrast(tokens.control, tokens[surface]) >= 3, `${theme}: control on ${surface}`);
    }
  }
});
