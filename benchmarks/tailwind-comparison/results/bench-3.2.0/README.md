# Once UI Bench on core 3.2.0 (leaderboard point)

Arms A (`once-harness`) and S (`stack`) regenerated on `@once-ui-system/core@3.2.0`
(npm latest, tarball sha256 228ed006e145d69433f1dc085fc9ccb228be55359927a05e55fcd9f79e1a3161),
`claude-sonnet-5-5` as pinned in `config.json`, `BENCH_TASKS=prompts/v2/tasks.json`.
Stack scaffold from once-ui-system/stack `main` at dcb487ab23b455b4fe6db35a881c9655086d9153
(package.json pins core 3.1.1; the scaffolder writes `^3.1.1`, which installs 3.2.0). bench-v1's
Stack arm ran on core 2.6.0 with the stack `preview` commit 9e8bc53e.
shadcn source at c2a67849 (config.json). MUI/Chakra/Mantine docs: fresh `fetch-docs.mjs`
snapshot 97813ed6ba74c112 (`docs-src.tgz`); bench-v1 kept no snapshot. Not used by A or S.

Raw runs (prompts, replies, files, gate logs, screenshots) are in the project files at `benchmark/bench-3.2.0/raw`, not in git.

## Frozen arms

`raw/t*/{shadcn-docs,tailwind-memory,mui-docs,chakra-docs,mantine-docs}` are **copies of the
bench-v1 runs** (results/bench-v1/raw, core 3.0.0-beta.1 era, Next 16.2.12), unchanged, so one
blind pool holds all seven arms. They were not regenerated. bench-v1 has no t11/t12 runs, so
those Pro tasks hold A and S only.

## Status

Complete, 30 Nov 2026. Lite (tasks 1,3,5,8,9 × A,S × 2 runs) and Pro (10,11,12 × A,S × 1 run):
26 runs, all accepted. Generation $60.72 (list price, uncached), arena $4.06, plus $1.58 on a
first arena pass voided below. Lorant approved going past the first $40 cap (to $90).

Per-run cost on 3.2.0 is about 2× bench-v1 (lite: Once UI $1.52 against $0.83, Stack $2.31
against $0.74), almost all input tokens: the model reads more of a larger harness (AGENTS.md
7.4k → 10.8k characters, bundles/app-shell.md 40k → 47k, some runs also read settings.md).

**Screenshots of the frozen arms.** bench-v1 kept its screenshots out of git, so the copied runs
had none, and the first arena pass judged 71 of 101 games with one app missing
(`arena-void-missing-shots/`, not used). `runner/regate-shots.mjs` re-ran the gates on each
frozen run's accepted attempt, on today's sandboxes, to re-make its screenshots (all passed);
gate results and run.json are unchanged. Then the arena ran again: 137 games, none missing.

**Rater quality scores** (`rate-api.mjs`) did not run: `blind.mjs` stops on the frozen runs'
multi-file layout. The leaderboard's Quality column is empty; arena Elo is the design score.

## Arena Elo (all tasks, 137 games)

| System | Elo (95% range) | bench-v1 |
| --- | --- | --- |
| shadcn/ui | 1236 (1126–1389) | 1277 |
| Once UI Stack (3.2.0) | 1073 (964–1196) | 1208 |
| Mantine | 1037 (933–1149) | 936 |
| Once UI (3.2.0) | 994 (891–1111) | 980 |
| Tailwind (no library) | 993 (895–1097) | 976 |
| Chakra UI | 892 (755–991) | 894 |
| MUI | 775 (581–887) | 730 |

Inside the ranges, nothing moved: Once UI still sits with Tailwind, Stack between them and
shadcn/ui, shadcn/ui first. Internal only, not for public claims.
