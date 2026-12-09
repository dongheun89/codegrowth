import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { collectDemoData, renderPage, demoFiles } from '../scripts/build-demo.js';

test('demo page is built from real output and tells the intended story', () => {
  const data = collectDemoData();
  const ids = data.alerts.map((a) => a.id);
  assert.ok(ids.includes('growth-spike'), `alerts: ${ids}`);
  for (const k of ['duplicateFiles', 'duplicateBlocks', 'unreferencedFiles', 'unusedDependencies']) {
    assert.ok(data.prune[k].length > 0, `peak should have ${k}`);
    assert.equal(data.pruneAfter[k].length, 0, `after pruning ${k} should be empty`);
  }
  assert.ok(data.prune.unusedDependencies.join(' ').includes('left-pad') || JSON.stringify(data.prune.unusedDependencies).includes('left-pad'));
  assert.ok(data.cleanup.after.total < data.cleanup.before.total, 'pruning shrinks the code');
  assert.match(data.session, /over the 500-line limit/);

  const html = renderPage(data);
  for (const s of ['<svg', 'What it flagged', 'What it suggested cutting', 'After pruning', 'Add the chart to your README', 'npx codegrowth readme', 'Show the numbers']) {
    assert.ok(html.includes(s), `missing ${s}`);
  }
  assert.ok(!/NaN|undefined|\[object Object\]/.test(html), 'no broken values on the page');
  assert.match(html, /Running prune again finds nothing left to flag/);

  // Search, social and accessibility basics.
  for (const s of ['<link rel="canonical" href="https://nolawi.github.io/codegrowth/">', 'property="og:image"', 'name="twitter:card"', 'name="theme-color"', 'rel="apple-touch-icon"', '<main id="main"', 'class="skip"', 'id="theme-toggle" aria-label=']) {
    assert.ok(html.includes(s), `missing ${s}`);
  }
  const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  assert.ok(ld['@graph'].some((n) => n['@type'] === 'SoftwareApplication' && n.name === 'codegrowth'));
  // Every icon and preview image the page links to is in docs/.
  const linked = [...html.matchAll(/<link rel="(?:icon|apple-touch-icon)" href="([^"]+)"|<meta property="og:image" content="https:\/\/nolawi\.github\.io\/codegrowth\/([^"]+)"/g)].map((m) => m[1] || m[2]);
  assert.ok(linked.length >= 3, `expected the favicons and social preview, found ${linked.join(', ')}`);
  for (const f of linked) assert.ok(existsSync(new URL(`../docs/${f}`, import.meta.url)), `docs/${f} is missing`);

  for (const [name, content] of Object.entries(demoFiles(data))) {
    const committed = readFileSync(new URL(`../docs/${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(committed, content, `docs/${name} is stale: run \`node scripts/build-demo.js\``);
  }
  assert.match(demoFiles(data)['hero-light.svg'], /agent-heavy weeks/);
  assert.match(demoFiles(data)['robots.txt'], /Sitemap: https:\/\/nolawi\.github\.io\/codegrowth\/sitemap\.xml/);
  assert.match(demoFiles(data)['sitemap.xml'], /<loc>https:\/\/nolawi\.github\.io\/codegrowth\/<\/loc>/);
});
