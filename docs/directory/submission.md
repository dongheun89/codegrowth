# Plugin directory submission notes

Draft answers for the Claude plugin directory's submission form, so submitting is copy-paste. Based on the [submit guide](https://claude.com/docs/plugins/submit) and [pre-submission checklist](https://claude.com/docs/plugins/pre-submission-checklist). Owner to review before submitting.

## Source

| Field | Value |
| --- | --- |
| Repository | `nolawi/codegrowth` |
| Plugin path | (empty: the plugin is the repository root) |
| Branch or tag | `stable`. The Release workflow moves it to each `v*` release, so the directory only sees released versions (#87). |

## Listing

| Field | Value |
| --- | --- |
| Description | Same as `description` in `.claude-plugin/plugin.json`. It leads with the README chart, the main use. |
| Main use to show | `/codegrowth:snapshot readme` adds a light/dark growth chart to the repo's README. |

## Data handling

| Question | Answer |
| --- | --- |
| Does the plugin read or store personal data? | No. It reads the user's git history and file contents locally to count lines. It doesn't collect names, emails or other personal data. Git commit authors are never read or stored. |
| Does it send data to services other than its declared connectors? | No. It makes no network requests at all and declares no connectors or MCP servers. |
| How long does it keep data? | The session hooks keep a small JSON baseline (file paths and line counts) per Claude Code session in the plugin data folder, delete it when the session ends, and clear any left over after 7 days. Anything else it writes (the README block and `.codegrowth/*.svg`) goes into the user's own repository, only when they ask. |
| Is it intended for people under 18? | No. It's a developer tool, not aimed at minors. |

## Compliance

- Contact email: nolpetros@gmail.com
- Four acknowledgements: owner to read and accept in the form.

## What reviewers will see

- **Hooks:** `node "${CLAUDE_PLUGIN_ROOT}/cli/codegrowth.js" hook <event>` on SessionStart, Stop and SessionEnd. Plain readable JavaScript, no dependencies, no lockfile, no package launchers.
- **Behavior:** read-only git commands, no network, no credentials. See "What runs on your machine" in the README.
- **Privacy policy:** https://github.com/nolawi/codegrowth#what-runs-on-your-machine (also `privacyPolicyUrl` in plugin.json).
- **Needs:** Claude Code 2.1.328 or newer (plugin.json declares `network.hosts`), plus Node 20+ and git on PATH.
- **Files:** checked in CI by `scripts/check-plugin-folder.js` against the directory's file rules.
