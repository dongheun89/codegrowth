# Example: Node or TypeScript library

[Back to the usage guide](../usage.md)

For a library, the most useful signals are tests keeping up with source, and the dependency count staying small.

## As a devDependency

```sh
npm install --save-dev codegrowth
```

```json
{
  "scripts": {
    "size": "codegrowth snapshot --by tag",
    "size:check": "codegrowth check --fail",
    "size:prune": "codegrowth prune"
  }
}
```

`--by tag` shows one row per release once you have at least 4 tags, which is what readers of a library care about. With fewer tags, `auto` (the default) uses relative times instead.

## In CI

Comment on pull requests that add a lot of code, and fail the build when an alert fires:

```yaml
name: codegrowth
on: pull_request
permissions:
  contents: read
  pull-requests: write
jobs:
  size:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: nolawi/codegrowth@main
        with: { mode: pr, threshold: 200 }
      - run: npx codegrowth check --fail
```

To keep the README block fresh on release instead of weekly, add a job on `push: tags: ['v*']` with `mode: readme` and `commit: true` (it needs `contents: write`).

## Optional `.codegrowth.json`

```json
{
  "by": "tag",
  "ignore": ["examples/", "benchmarks/"],
  "alerts": { "maxNewDeps": 2 }
}
```
