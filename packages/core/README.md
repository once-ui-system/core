<br/>

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://docs.once-ui.com/trademarks/icon-dark.svg" width="64" height="64">
    <source media="(prefers-color-scheme: light)" srcset="https://docs.once-ui.com/trademarks/icon-light.svg" width="64" height="64">
    <img alt="Once UI Logo" src="https://docs.once-ui.com/trademarks/icon-dark.svg" width="64" height="64">
  </picture><picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://docs.once-ui.com/trademarks/type-dark.svg" width="200" height="64">
    <source media="(prefers-color-scheme: light)" srcset="https://docs.once-ui.com/trademarks/type-light.svg" width="200" height="64">
    <img alt="Once UI Wordmark" src="https://docs.once-ui.com/trademarks/type-dark.svg" width="200" height="64">
  </picture>

  <br/>

  The open-source, agentic design system for React

  [![npm version](https://img.shields.io/npm/v/@once-ui-system/core.svg)](https://www.npmjs.com/package/@once-ui-system/core)
  [![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE.md)
  [![npm downloads](https://img.shields.io/npm/dm/@once-ui-system/core.svg)](https://www.npmjs.com/package/@once-ui-system/core)
  [![Discord](https://img.shields.io/discord/1083398120035074148?color=7289da&logo=discord&logoColor=white)](https://discord.com/invite/5EyAQ4eNdS)
</div>



<br/>

## Documentation

Learn how to set up and build with Once UI at [docs.once-ui.com](https://docs.once-ui.com/once-ui/quick-start).

## Installation

```bash
npm install @once-ui-system/core
```

## AI codegen harness

This package includes an agent-first harness under `ai/` for generating Once UI code with minimal context: `AGENTS.md` (about 4KB, it maps tasks to bundles) plus the one bundle the task needs.

| Resource | Path |
|----------|------|
| Start here | `@once-ui-system/core/AGENTS.md` |
| Task bundles (scoped rules, components, types, gotchas and a gold example in one read) | `@once-ui-system/core/ai/bundles/{id}.md` |
| Every component, one line each | `@once-ui-system/core/ai/index.md` |
| One component | `@once-ui-system/core/ai/components/{Name}.md` |
| For tools: manifest, spec, catalog, tasks, JSON slices and bundles | `@once-ui-system/core/ai/tooling/` (the old `ai/manifest.json`, `ai/catalog.json`… export paths still resolve) |

**One-time setup in your app** (writes project `AGENTS.md`, `CLAUDE.md` and a Cursor rule):

```bash
npx -p @once-ui-system/core once-ui-init-agent
```

**Validate generated code:**

```bash
npx -p @once-ui-system/core once-ui-validate-ai-code src/app/page.tsx
```

Full guide: [docs.once-ui.com/once-ui/ai-coding](https://docs.once-ui.com/once-ui/ai-coding)

Machine-readable discovery: see the `onceUi` field in this package's `package.json`.

## Authors

Built and maintained by [**Lorant One**](https://lorant.one).

## Community

Join the [Design Engineers Club](https://discord.com/invite/5EyAQ4eNdS) for help, support and discussion.

Found a bug? Report it [here](https://github.com/once-ui-system/core/issues/new?labels=bug&template=bug_report.md). Got a feature request? Submit it [here](https://github.com/once-ui-system/core/issues/new?labels=feature%20request&template=feature_request.md).

## Contributing

Please read our [CONTRIBUTING.md](https://github.com/once-ui-system/core/blob/main/CONTRIBUTING.md) for details on our code of conduct, and the process for submitting pull requests to Once UI.

## Sponsors

Once UI is an indie project. [Sponsor us](https://once-ui.com/sponsors) and get featured on our site.

Supported by:

<p align="center">
  <a href="https://neon.com"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/once-ui-system/core/main/.github/assets/sponsors/neon-logo-dark.svg">
    <img alt="Neon" src="https://raw.githubusercontent.com/once-ui-system/core/main/.github/assets/sponsors/neon-logo-light.svg" height="34">
  </picture></a>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://sentry.io"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/once-ui-system/core/main/.github/assets/sponsors/sentry-logo-dark.svg">
    <img alt="Sentry" src="https://raw.githubusercontent.com/once-ui-system/core/main/.github/assets/sponsors/sentry-logo-light.svg" height="32">
  </picture></a>
  &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
  <a href="https://claude.com"><picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/once-ui-system/core/main/.github/assets/sponsors/claude-logo-dark.svg">
    <img alt="Claude" src="https://raw.githubusercontent.com/once-ui-system/core/main/.github/assets/sponsors/claude-logo-light.svg" height="30">
  </picture></a>
</p>

<p align="center">
  <sub>Once UI is part of the <a href="https://neon.com">Neon</a> Open Source Program and <a href="https://sentry.io/for/open-source/">Sentry for Open Source</a>, and is built with <a href="https://claude.com">Claude</a>.</sub>
</p>
