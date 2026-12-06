import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ResumeTheme } from '../types/resume.ts';
import {
  A4_HEIGHT_PX,
  describeOverflow,
  getFitSuggestions,
  getPageOverflow,
} from './pageOverflow.ts';

const theme = (overrides: Partial<ResumeTheme> = {}): ResumeTheme => ({
  fontFamily: 'ubuntu',
  accentColor: '#3a8fd8',
  fontSize: 'medium',
  lineSpacing: 'normal',
  sectionSpacing: 'normal',
  ...overrides,
});

test('A4 is 297mm in CSS pixels', () => {
  assert.ok(Math.abs(A4_HEIGHT_PX - 1122.52) < 0.01);
});

test('a short resume (below one page) does not overflow', () => {
  assert.deepEqual(getPageOverflow(600), { pages: 1, overflows: false });
});

test('a resume sitting exactly at one A4 page does not overflow', () => {
  assert.deepEqual(getPageOverflow(A4_HEIGHT_PX), { pages: 1, overflows: false });
});

test('browser rounding of the page height (1123px) does not trigger a warning', () => {
  assert.equal(getPageOverflow(Math.ceil(A4_HEIGHT_PX)).overflows, false);
  assert.equal(getPageOverflow(A4_HEIGHT_PX + 1).overflows, false);
});

test('content clearly past the first page overflows onto page 2', () => {
  assert.deepEqual(getPageOverflow(A4_HEIGHT_PX + 40), { pages: 2, overflows: true });
});

test('page count grows with height', () => {
  assert.equal(getPageOverflow(A4_HEIGHT_PX * 2).pages, 2);
  assert.equal(getPageOverflow(A4_HEIGHT_PX * 2 + 40).pages, 3);
});

test('zero, negative and non-finite heights are treated as one page', () => {
  for (const height of [0, -50, Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.deepEqual(getPageOverflow(height), { pages: 1, overflows: false });
  }
});

test('suggestions list only the presets that are not already at their smallest', () => {
  assert.deepEqual(getFitSuggestions(theme()), [
    'Small font size',
    'Compact line spacing',
    'Compact section spacing',
  ]);
  assert.deepEqual(getFitSuggestions(theme({ fontSize: 'small' })), [
    'Compact line spacing',
    'Compact section spacing',
  ]);
  assert.deepEqual(
    getFitSuggestions(theme({ fontSize: 'small', lineSpacing: 'compact', sectionSpacing: 'compact' })),
    [],
  );
});

test('message names the page count and the suggestions', () => {
  assert.match(describeOverflow(2, ['Small font size', 'Compact line spacing']), /2 pages/);
  assert.match(
    describeOverflow(2, ['Small font size', 'Compact line spacing']),
    /Try Small font size, Compact line spacing\./,
  );
});

test('message falls back to trimming advice when the theme is already as small as it gets', () => {
  assert.match(describeOverflow(3, []), /3 pages/);
  assert.match(describeOverflow(3, []), /trimming/);
});
