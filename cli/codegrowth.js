#!/usr/bin/env node
import { checkNode } from '../src/node-check.js';

const argv = process.argv.slice(2);
const tooOld = checkNode(argv, process.versions.node, process.stderr);

if (tooOld !== null) {
  process.exitCode = tooOld;
} else {
  // Loaded only after the version check, so an old Node gets the message above
  // instead of a syntax or API error from the rest of the code.
  const { main } = await import('../src/cli.js');
  main(argv).then(
    (code) => { process.exitCode = code ?? 0; },
    (err) => {
      process.stderr.write(`codegrowth: ${err && err.message ? err.message : err}\n`);
      if (process.env.CODEGROWTH_DEBUG && err && err.stack) process.stderr.write(err.stack + '\n');
      process.exitCode = 2;
    },
  );
}
