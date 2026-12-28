'use strict';
/* SPDX-License-Identifier: GPL-3.0-only */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const test = require('node:test');
const { browserSource, output } = require('../scripts/render_browser_demo');

test('Published display renderers match the device source and catalogue', async () => {
  const source = fs.readFileSync(output, 'utf8').replace(/\r\n/g, '\n');
  assert.ok(source === browserSource(), 'Run node scripts/render_browser_demo.js in s1panel');
  const browser = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
  assert.equal(typeof browser.instrumentScreen.render, 'function');
  assert.deepEqual(
    browser.screens.map((d) => d.id).sort(),
    ['instrument', ...Object.keys(browser.otherScreens.RENDERERS)].sort()
  );
});
