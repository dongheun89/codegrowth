#!/usr/bin/env node
// On a pull request: warn when the plugin or CLI changed but CHANGELOG.md
// didn't, since users only hear about changes through the changelog and a
// version bump. Usage: node scripts/check-changelog.js <base-ref>
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SHIPPED = /^(cli|src|skills|agents|hooks|\.claude-plugin)\//;

export function changelogWarning(changed) {
  const shipped = changed.filter((p) => SHIPPED.test(p));
  if (!shipped.length || changed.includes('CHANGELOG.md')) return null;
  return `This PR changes ${shipped.length} shipped file${shipped.length === 1 ? '' : 's'} (${shipped.slice(0, 3).join(', ')}${shipped.length > 3 ? ', ...' : ''}) but not CHANGELOG.md. Add a line under [Unreleased], or ignore this if the change isn't user-facing.`;
}

function main() {
  const base = process.argv[2];
  if (!base) { console.error('usage: check-changelog.js <base-ref>'); process.exit(2); }
  const out = execFileSync('git', ['diff', '--name-only', `${base}...HEAD`], { encoding: 'utf8' });
  const msg = changelogWarning(out.split('\n').filter(Boolean));
  // A warning annotation, not a failure: docs-only or internal changes are fine.
  console.log(msg ? `::warning title=CHANGELOG.md::${msg}` : 'ok: CHANGELOG.md is updated or nothing shipped changed');
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
