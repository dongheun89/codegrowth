# Example: Python or Go repo

[Back to the usage guide](../usage.md)

codegrowth is written in JavaScript, but it measures any git repository. A Python, Go, Rust or Java project doesn't need a `package.json`, and nothing has to be added to the project.

## Look once with npx

With Node 20 or newer installed:

```sh
cd my-python-project
npx codegrowth snapshot
npx codegrowth prune
```

| Language | Tests are found by | Dependencies are counted from |
|:--|:--|:--|
| Python | `tests/`, `test_*.py`, `*_test.py`, `conftest.py` | `requirements*.txt`, `pyproject.toml`, `Pipfile` |
| Go | `*_test.go`, `testdata/` | `go.mod` |
| Rust | `tests/` | `Cargo.toml` |

`.venv/`, `venv/`, `__pycache__/`, `*.egg-info/`, `target/`, `go.sum` and the other lock files are skipped.

## Keep the README block with the Action

The [GitHub Action](../usage.md#github-action) works the same in any language. Copy the workflow as it is: GitHub's runners already have Node, so your project needs no setup.

## Use it from Claude Code

The [plugin](../usage.md#claude-code-plugin) works in any git repo. It adds nothing to the project: ask "is this repo growing too fast?" or run `/codegrowth:prune`.

## Optional `.codegrowth.json`

```json
{
  "ignore": ["migrations/", "*.ipynb"],
  "categories": { "docs": ["notebooks/**"] }
}
```
