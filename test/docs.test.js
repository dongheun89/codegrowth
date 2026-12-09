import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { main } from '../src/cli.js';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const DOCS = ['README.md', 'docs/usage.md', ...readdirSync(join(root, 'docs/examples')).map((f) => `docs/examples/${f}`)];

async function helpText() {
  let text = '';
  const sink = { write: (s) => { text += s; return true; } };
  await main(['help'], { stdout: sink, stderr: sink, cwd: root });
  return text;
}

// Every `codegrowth <command> [--flag ...]` the docs show, from code blocks and inline code.
function commandsIn(md) {
  const found = [];
  const re = /(?:(?<=^|\n\s*|[`"])|npx |node cli\/)codegrowth(?:\.js)? ([a-z]+)((?: (?:-[-a-zA-Z]+|[^\s`"'#|]+))*)/g;
  for (const block of md.match(/```[\s\S]*?```|`[^`\n]+`|"[^"\n]*codegrowth[^"\n]*"/g) || []) {
    for (const m of block.matchAll(re)) {
      found.push({ cmd: m[1], flags: (m[2].match(/(?<=\s|^)--?[a-zA-Z][-a-zA-Z]*/g) || []) });
    }
  }
  return found;
}

test('every command and flag in the docs exists in --help', async () => {
  const help = await helpText();
  const commands = new Set([...help.matchAll(/^ {2}([a-z]+)\b/gm)].map((m) => m[1]));
  const flags = new Set([...help.matchAll(/(?<![\w-])(--?[a-zA-Z][-a-zA-Z]*)/g)].map((m) => m[1]));
  let checked = 0;
  for (const file of DOCS) {
    for (const { cmd, flags: fl } of commandsIn(readFileSync(join(root, file), 'utf8'))) {
      assert.ok(commands.has(cmd), `${file}: "codegrowth ${cmd}" is not a command in --help`);
      for (const f of fl) assert.ok(flags.has(f), `${file}: "codegrowth ${cmd} ${f}" is not an option in --help`);
      checked++;
    }
  }
  assert.ok(checked >= 20, `only found ${checked} commands in the docs`);
});

test('docs links between the usage guide and examples resolve', () => {
  for (const file of DOCS) {
    const md = readFileSync(join(root, file), 'utf8');
    for (const [, target] of md.matchAll(/\]\(((?:\.\.\/|docs\/|examples\/)[^)#\s]+\.md)(?:#[^)]*)?\)/g)) {
      const path = join(root, dirname(file), target);
      assert.doesNotThrow(() => readFileSync(path), `${file}: broken link ${target}`);
    }
  }
});
