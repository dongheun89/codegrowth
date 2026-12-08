#!/usr/bin/env node
// Checks the plugin folder (this repo) against the Claude plugin directory's
// file rules, so problems show up in CI rather than at submission:
// https://claude.com/docs/plugins/pre-submission-checklist
import { execFileSync } from 'node:child_process';
import { lstatSync, readFileSync } from 'node:fs';
import { join, dirname, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const KiB = 1024;
const IMAGE = new Set(['.png', '.jpg', '.jpeg', '.gif', '.webp']);
const FONT = new Set(['.woff', '.woff2', '.ttf', '.otf']);
const SYSTEM = new Set(['.ds_store', 'thumbs.db', 'desktop.ini']);
const WINDOWS_DEVICE = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;

// files: [{ path, size, mode, text? }] where mode is git's file mode.
export function checkFolder(files) {
  const problems = [];
  if (files.length > 512) problems.push(`${files.length} files; the directory holds plugins with more than 512 for review`);
  const lower = new Map();
  for (const f of files) {
    const name = basename(f.path);
    const ext = extname(name).toLowerCase();
    const parts = f.path.split('/');
    if (SYSTEM.has(name.toLowerCase()) || parts.includes('__MACOSX')) problems.push(`${f.path}: system file, remove it`);
    if (f.mode === '120000') problems.push(`${f.path}: symbolic link; commit the real file`);
    if (f.mode === '160000') problems.push(`${f.path}: git submodule; the directory doesn't follow submodules`);
    for (const p of parts) {
      if (p.includes(':') || /[. ]$/.test(p) || WINDOWS_DEVICE.test(p)) problems.push(`${f.path}: name isn't valid on Windows`);
    }
    const key = f.path.toLowerCase();
    if (lower.has(key)) problems.push(`${f.path} and ${lower.get(key)} differ only by capitalization`);
    lower.set(key, f.path);
    if (f.size > 5 * KiB * KiB) problems.push(`${f.path}: over 5 MiB`);
    const media = IMAGE.has(ext) || FONT.has(ext);
    if (!media && f.size > 256 * KiB) problems.push(`${f.path}: ${Math.round(f.size / KiB)} KiB; non-image files over 256 KiB are held for review`);
    if (!media && f.text === false) problems.push(`${f.path}: binary file that isn't an image or font; held for review`);
    if (f.text && /^version https:\/\/git-lfs\.github\.com\/spec/.test(f.text)) problems.push(`${f.path}: Git LFS pointer; commit the real file`);
  }
  return problems;
}

function trackedFiles() {
  const out = execFileSync('git', ['ls-files', '-s', '-z'], { cwd: ROOT, encoding: 'utf8' });
  return out.split('\0').filter(Boolean).map((line) => {
    const [meta, path] = line.split('\t');
    const mode = meta.split(' ')[0];
    if (mode !== '100644' && mode !== '100755') return { path, mode, size: 0 };
    const full = join(ROOT, path);
    const size = lstatSync(full).size;
    const buf = readFileSync(full);
    const text = buf.subarray(0, 8000).includes(0) ? false : buf.subarray(0, 200).toString('utf8');
    return { path, mode, size, text };
  });
}

function main() {
  const files = trackedFiles();
  const problems = checkFolder(files);
  const attrs = readFileSync(join(ROOT, '.gitattributes'), 'utf8');
  if (/export-ignore|export-subst|\bfilter=/.test(attrs)) problems.push('.gitattributes uses export-ignore, export-subst or a filter; the directory can\'t validate that');
  if (problems.length) {
    console.error(problems.map((p) => `- ${p}`).join('\n'));
    process.exit(1);
  }
  console.log(`ok: ${files.length} files meet the plugin directory's file rules`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
