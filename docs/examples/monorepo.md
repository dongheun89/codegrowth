# Example: monorepo

[Back to the usage guide](../usage.md)

codegrowth always measures the whole repository, from its git root. Running it inside `packages/web` still counts every package. Here are the two common setups.

## One block for the whole repo

Keep the root README short, and write the block to its own page:

```json
{
  "readme": { "file": "docs/STATS.md" },
  "alerts": { "concentrationPct": 70 }
}
```

```sh
npx codegrowth readme
```

The `concentrated-growth` alert names the folder that most of the new lines landed in, for example `packages/web/`. That tells you which package is growing without one block per package. Raise `concentrationPct` if one package is expected to get most of the work.

## A block for one package

Give the package its own config, which ignores the rest of the repo, and point the block at the package's README. Save this as `packages/web/.codegrowth.json`:

```json
{
  "ignore": ["packages/api/", "packages/shared/", "tools/"],
  "readme": { "file": "packages/web/README.md" }
}
```

Run it from the repo root:

```sh
npx codegrowth readme -c packages/web/.codegrowth.json
```

Charts are written to `.codegrowth/` at the repo root, and the paths in the block are relative to the package README, so they still resolve on GitHub. Each package with its own block uses the same chart files, so write at most one package block per repo, or turn charts off with `"readme": { "sparkline": false }` for the others.

## Plugin options for big repos

If the session warning fires too often in a large monorepo, raise **Session line limit** with `/plugin configure codegrowth@codegrowth`, or add the repo's folder to **Repos to skip**.
