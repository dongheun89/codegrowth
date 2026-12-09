# Example: Angular app

[Back to the usage guide](../usage.md)

A typical Angular CLI project works with no config. codegrowth reads files from git, so the `.angular/` cache and `node_modules/` (both gitignored) are never counted, and `dist/` is always skipped.

| What | Counted as |
|:--|:--|
| `src/**/*.ts`, `*.html`, `*.scss`, `*.css` | source |
| `*.spec.ts`, `e2e/`, `cypress/`, `playwright/` | tests |
| `README.md`, `docs/` | docs |
| `angular.json`, `tsconfig*.json`, `package.json`, `.editorconfig` | config |
| `dist/`, `node_modules/`, `package-lock.json`, `*.map` | skipped |

Dependencies are counted from `package.json`, so a burst of new packages triggers the `deps-jump` alert.

## As a devDependency

```sh
npm install --save-dev codegrowth
```

```json
{
  "scripts": {
    "start": "ng serve",
    "build": "ng build",
    "test": "ng test",
    "size": "codegrowth snapshot",
    "size:readme": "codegrowth readme",
    "size:check": "codegrowth check --fail"
  }
}
```

Then `npm run size` prints the history, and `npm run size:readme` writes the block into `README.md`.

## Optional `.codegrowth.json`

If you keep generated API clients or mock data in the repo, leave them out of the numbers:

```json
{
  "ignore": ["src/app/api/generated/**", "src/assets/mocks/**"],
  "categories": { "tests": ["src/testing/**"] }
}
```

## In CI

Add the [GitHub Action](../usage.md#github-action) as it is. It needs Node, which GitHub's runners already have, and it doesn't need `npm ci`.
