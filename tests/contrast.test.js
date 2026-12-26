'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { normalizeHex, relativeLuminance, contrastRatio, assessContrast, formatRatio, cssVariables } = require('../contrast.js');

const approximate = (actual, expected, tolerance = 0.001) => assert.ok(Math.abs(actual - expected) < tolerance, `${actual} should be within ${tolerance} of ${expected}`);

test('normalizes short and long opaque hex colors', () => {
  assert.equal(normalizeHex('#AbC'), '#aabbcc');
  assert.equal(normalizeHex('  ABCDEF '), '#abcdef');
  assert.equal(normalizeHex('#000'), '#000000');
});
test('rejects invalid colors and alpha channels', () => {
  for (const invalid of ['', '#12', '#1234', '#12345678', '#zzzzzz', 'red', 'rgb(0,0,0)', null, 123, '#123456;']) assert.equal(normalizeHex(invalid), null);
});
test('black and white luminance endpoints', () => {
  assert.equal(relativeLuminance('#000'), 0);
  approximate(relativeLuminance('#fff'), 1);
});
test('primary colors match the WCAG linear-light weights', () => {
  approximate(relativeLuminance('#f00'), 0.2126);
  approximate(relativeLuminance('#0f0'), 0.7152);
  approximate(relativeLuminance('#00f'), 0.0722);
  approximate(relativeLuminance('#808080'), 0.21586);
  approximate(relativeLuminance('#0a0a0a'), 0.00303527);
});
test('identical colors have minimum ratio and black/white has maximum', () => {
  assert.equal(contrastRatio('#dba791', '#dba791'), 1);
  assert.equal(contrastRatio('#000000', '#ffffff'), 21);
});
test('contrast is symmetric and well-known grays straddle the AA normal threshold', () => {
  approximate(contrastRatio('#767676', '#fff'), 4.54222);
  approximate(contrastRatio('#777', '#fff'), 4.47809);
  assert.equal(contrastRatio('#123456', '#fae8ff'), contrastRatio('#fae8ff', '#123456'));
  assert.equal(assessContrast(contrastRatio('#767676', '#fff')).aaNormal, true);
  assert.equal(assessContrast(contrastRatio('#777', '#fff')).aaNormal, false);
});
test('AA and AAA pass only at the actual inclusive thresholds', () => {
  assert.deepEqual(assessContrast(2.999), { aaNormal: false, aaLarge: false, aaaNormal: false, aaaLarge: false });
  assert.deepEqual(assessContrast(3), { aaNormal: false, aaLarge: true, aaaNormal: false, aaaLarge: false });
  assert.equal(assessContrast(4.4999).aaNormal, false);
  assert.deepEqual(assessContrast(4.5), { aaNormal: true, aaLarge: true, aaaNormal: false, aaaLarge: true });
  assert.equal(assessContrast(6.9999).aaaNormal, false);
  assert.deepEqual(assessContrast(7), { aaNormal: true, aaLarge: true, aaaNormal: true, aaaLarge: true });
});
test('display is truncated near a threshold instead of rounded up', () => {
  assert.equal(formatRatio(4.4999, 'fr-FR'), '4,49');
  assert.equal(formatRatio(4.5, 'fr-FR'), '4,50');
  assert.equal(formatRatio(21, 'en-US'), '21.00');
});
test('CSS export contains only canonical colors and uses variables', () => {
  const css = cssVariables('abc', '#FFFFFF');
  assert.ok(css.includes('--color-text: #aabbcc;'));
  assert.ok(css.includes('--color-background: #ffffff;'));
  assert.ok(css.includes('background-color: var(--color-background)'));
  assert.throws(() => cssVariables('red; color: yellow', '#fff'), TypeError);
});
test('math does not silently accept invalid input', () => {
  assert.throws(() => relativeLuminance('red'), TypeError);
  assert.throws(() => contrastRatio('#fff', '#abcd'), TypeError);
  for (const invalid of [NaN, Infinity, -1, 0.5, 22]) {
    assert.throws(() => assessContrast(invalid), RangeError);
    assert.throws(() => formatRatio(invalid), RangeError);
  }
});
