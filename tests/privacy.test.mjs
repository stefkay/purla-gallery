import assert from 'node:assert/strict';
import test from 'node:test';
import { getPublishedPrivacyNotice, PRIVACY_PATH } from '../src/config/privacy.ts';
import { getPublishedTermsNotice, TERMS_PATH } from '../src/config/terms.ts';

const sample = {
  controllerName: 'Synthetic controller',
  contactEmail: 'privacy@example.test',
  updatedOn: '2027-01-01',
  sections: {
    en: [{ heading: 'Synthetic notice', paragraphs: ['For testing only.'] }],
    bg: [{ heading: 'Тестов текст', paragraphs: ['Само за тест.'] }],
  },
};

test('a policy requires explicitly approved content in both languages', () => {
  assert.equal(PRIVACY_PATH, '/privacy');
  assert.equal(getPublishedPrivacyNotice(null), null);
  assert.deepEqual(getPublishedPrivacyNotice(sample), sample);
  for (const locale of ['en', 'bg']) {
    assert.equal(
      getPublishedPrivacyNotice({ ...sample, sections: { ...sample.sections, [locale]: [] } }),
      null
    );
    for (const section of [
      { heading: ' ', paragraphs: ['Text'] },
      { heading: 'Heading', paragraphs: [] },
      { heading: 'Heading', paragraphs: [' '] },
    ]) {
      assert.equal(
        getPublishedPrivacyNotice({
          ...sample,
          sections: { ...sample.sections, [locale]: [section] },
        }),
        null
      );
    }
  }
});

test('the published notice requires a valid, explicit revision date', () => {
  for (const updatedOn of ['', '2027-02-29', '2027-13-01', '01/01/2027', 'not-a-date'])
    assert.equal(getPublishedPrivacyNotice({ ...sample, updatedOn }), null);
  assert.deepEqual(getPublishedPrivacyNotice({ ...sample, updatedOn: '2028-02-29' }), {
    ...sample,
    updatedOn: '2028-02-29',
  });
});

test('a public controller name and valid contact email are required', () => {
  for (const change of [
    { controllerName: '' },
    { controllerName: ' ' },
    { contactEmail: '' },
    { contactEmail: 'not-an-email' },
    { contactEmail: 'privacy@example.test?subject=other' },
    { contactEmail: 'privacy@example.test\r\nBcc: other@example.test' },
  ])
    assert.equal(getPublishedPrivacyNotice({ ...sample, ...change }), null);
});

test('terms are independently gated and require approved localized content, public operator and contact', () => {
  const { controllerName: _, ...content } = sample;
  const terms = { ...content, operatorName: 'Synthetic operator' };
  assert.equal(TERMS_PATH, '/terms');
  assert.equal(getPublishedTermsNotice(null), null);
  assert.deepEqual(getPublishedTermsNotice(terms), terms);
  for (const changes of [
    { operatorName: '' },
    { contactEmail: 'not-an-email' },
    { updatedOn: '2027-02-29' },
    { sections: { ...terms.sections, bg: [] } },
    { sections: { ...terms.sections, en: [{ heading: 'Title', paragraphs: [' '] }] } },
  ])
    assert.equal(getPublishedTermsNotice({ ...terms, ...changes }), null);
});
