'use strict';
// A small DOM double exercises the UI logic without a browser dependency.
// This complements, not replaces, a manual test in a real browser.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const math = require('../contrast.js');

function setup() {
  const ids = new Map();
  const element = () => ({ value: '', textContent: '', hidden: false, disabled: false, attrs: {}, events: {},
    dataset: {}, className: '', classList: { toggle() {} }, style: { setProperty() {} },
    setAttribute(key, value) { this.attrs[key] = value; }, addEventListener(event, callback) { this.events[event] = callback; },
    focus() { this.focused = true; }, select() { this.selected = true; }, remove() {} });
  const id = name => { if (!ids.has(name)) ids.set(name, element()); return ids.get(name); };
  id('foregroundHex').value = '#213d35';
  id('backgroundHex').value = '#f8edda';
  const preset = element();
  preset.dataset = { fg: '#000000', bg: '#ffffff' };
  let downloaded = null;
  const document = { getElementById: id, querySelectorAll: selector => selector === '.preset' ? [preset] : [],
    createElement() { return { click() { downloaded = this.download; }, remove() {} }; }, body: { append() {} } };
  let clipboard = null;
  const sandbox = { ContrastMath: math, document, navigator: { clipboard: { async writeText(value) { clipboard = value; } } },
    setTimeout: fn => { fn(); return 1; }, clearTimeout() {}, Blob, URL: { createObjectURL() { return 'blob:example'; }, revokeObjectURL() {} } };
  vm.runInNewContext(readFileSync(path.join(__dirname, '../app.js'), 'utf8'), sandbox);
  return { id, preset, sandbox, clipboard: () => clipboard, downloaded: () => downloaded };
}

test('UI interactions maintain consistent input, contrast and export state', async () => {
  const {id, preset, clipboard, downloaded} = setup();
  preset.events.click();
  assert.equal(id('ratioValue').textContent, '21,00');
  assert.equal(id('aaNormal').textContent, '✓ Réussi');
  id('swapButton').events.click();
  assert.equal(id('foregroundHex').value, '#ffffff');
  assert.equal(id('ratioValue').textContent, '21,00');
  id('backgroundHex').value = '#777';
  id('backgroundHex').events.input();
  assert.equal(id('aaNormal').textContent, '✕ Échec');
  assert.equal(id('aaLarge').textContent, '✓ Réussi');
  id('backgroundHex').value = 'bad!';
  id('backgroundHex').events.input();
  assert.equal(id('backgroundHex').attrs['aria-invalid'], 'true');
  assert.equal(id('copyButton').disabled, true);
  assert.equal(id('invalid-note').hidden, false);
  assert.equal(id('ratioValue').textContent, '4,47');
  id('backgroundPicker').value = '#000000';
  id('backgroundPicker').events.input();
  assert.equal(id('backgroundHex').value, '#000000');
  assert.equal(id('invalid-note').hidden, true);
  assert.equal(id('copyButton').disabled, false);
  await id('copyButton').events.click();
  assert.equal(clipboard(), id('cssOutput').value);
  id('downloadButton').events.click();
  assert.equal(downloaded(), 'palette.css');
});

test('copy fallback selects the code when clipboard permission is unavailable', async () => {
  const {id,sandbox} = setup();
  delete sandbox.navigator.clipboard;
  await id('copyButton').events.click();
  assert.equal(id('cssOutput').focused, true);
  assert.equal(id('cssOutput').selected, true);
  assert.match(id('exportStatus').textContent, /Copie automatique indisponible/);
});
