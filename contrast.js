/* Color math lives here, independently of the browser UI. */
(function (root, factory) {
  'use strict';
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    root.ContrastMath = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const THRESHOLDS = Object.freeze({
    aaNormal: 4.5,
    aaLarge: 3,
    aaaNormal: 7,
    aaaLarge: 4.5,
  });

  /** Accept only opaque sRGB hex colors: #RGB or #RRGGBB (the # is optional). */
  function normalizeHex(value) {
    if (typeof value !== 'string') return null;
    const hex = value.trim().replace(/^#/, '').toLowerCase();
    if (/^[0-9a-f]{3}$/.test(hex)) {
      return '#' + [...hex].map(character => character + character).join('');
    }
    return /^[0-9a-f]{6}$/.test(hex) ? '#' + hex : null;
  }

  /** Convert a normalized sRGB channel (0…1) to linear light. */
  function linearize(channel) {
    return channel <= 0.04045
      ? channel / 12.92
      : ((channel + 0.055) / 1.055) ** 2.4;
  }

  /** WCAG 2.2 relative luminance, in the range [0, 1]. */
  function relativeLuminance(value) {
    const hex = normalizeHex(value);
    if (!hex) throw new TypeError('Expected an opaque hexadecimal sRGB color');
    const channels = [1, 3, 5].map(index => linearize(parseInt(hex.slice(index, index + 2), 16) / 255));
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  }

  /** A ratio is independent of which color is assigned to the foreground. */
  function contrastRatio(first, second) {
    const a = relativeLuminance(first);
    const b = relativeLuminance(second);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  /** Compare the raw ratio, never a rounded display value. */
  function assessContrast(ratio) {
    if (!Number.isFinite(ratio) || ratio < 1 || ratio > 21) {
      throw new RangeError('Contrast ratio must be a finite number between 1 and 21');
    }
    return Object.fromEntries(Object.entries(THRESHOLDS).map(([name, threshold]) => [name, ratio >= threshold]));
  }

  /** Truncate (rather than round up) for display near the WCAG thresholds. */
  function formatRatio(ratio, locale = 'fr-FR') {
    if (!Number.isFinite(ratio) || ratio < 1 || ratio > 21) {
      throw new RangeError('Contrast ratio must be a finite number between 1 and 21');
    }
    return (Math.floor(ratio * 100) / 100).toLocaleString(locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  function cssVariables(foreground, background) {
    const text = normalizeHex(foreground);
    const surface = normalizeHex(background);
    if (!text || !surface) throw new TypeError('Expected an opaque hexadecimal sRGB color');
    return `:root {\n  --color-text: ${text};\n  --color-background: ${surface};\n}\n\nbody {\n  color: var(--color-text);\n  background-color: var(--color-background);\n}\n`;
  }

  return Object.freeze({ THRESHOLDS, normalizeHex, relativeLuminance, contrastRatio, assessContrast, formatRatio, cssVariables });
});
