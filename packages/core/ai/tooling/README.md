# ai/tooling: for tools, not for agents

Stop here if you are an agent writing code. Nothing in this folder helps you write it, and every file you open here is re-sent on every later turn (`spec.json` alone is close to 300 KB).

Everything you need is in `../../AGENTS.md`: read it, one bundle (`ai/bundles/<task>.md`) and the `ai/components/<Name>.md` slices it names, in one step, by path.

This folder holds what the validator, the MCP server, the docs site and the tests read: `spec.json`, `catalog.json`, `manifest.json`, `tokens.json`, `functions.json`, `gotchas.json`, the rules sources, the task files, the examples and the JSON slices and bundles. Their old paths (`@once-ui-system/core/ai/spec.json` and the rest) still resolve.
