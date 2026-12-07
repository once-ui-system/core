#!/usr/bin/env node
/**
 * Scaffold agent harness pointers in a consumer project.
 * Usage: npx once-ui-init-agent [--force] [--dry-run]
 *
 * Writes the Once UI harness section into AGENTS.md (read by Codex, Cursor,
 * Copilot, Gemini CLI, Zed and most other agents) and CLAUDE.md (read by
 * Claude Code, which does not read AGENTS.md), plus a Cursor rule. The section
 * sits between markers, so an existing file keeps everything else and a rerun
 * changes nothing; `--force` replaces a section already there. A CLAUDE.md
 * that already imports AGENTS.md (`@AGENTS.md`) is left alone, since it would
 * load the section twice.
 */

const fs = require("node:fs");
const path = require("node:path");

const PACKAGE_ROOT = path.join(__dirname, "..");
const MARKER_START = "<!-- once-ui-agent-harness:start -->";
const MARKER_END = "<!-- once-ui-agent-harness:end -->";

const PKG = "node_modules/@once-ui-system/core";

// The bundle table from the package's AGENTS.md, so an agent goes straight
// from this section to its task's bundle and the slices beside it, and reads
// them with AGENTS.md in one step. The Adds column (what the bundle already
// holds) stays in AGENTS.md; here each row is the path to read.
function bundleTable() {
  try {
    const agents = fs.readFileSync(path.join(PACKAGE_ROOT, "AGENTS.md"), "utf8");
    const start = agents.indexOf("<!-- tasks:start -->");
    const end = agents.indexOf("<!-- tasks:end -->");
    if (start < 0 || end < 0) return "";
    const rows = agents
      .slice(start + "<!-- tasks:start -->".length, end)
      .trim()
      .split("\n")
      .slice(2)
      .map((line) => line.split("|").map((cell) => cell.trim()))
      .filter((cells) => cells.length >= 6)
      .map(
        ([, bundle, title, , screens]) =>
          `| ${bundle.replace("`ai/", `\`${PKG}/ai/`)} | ${title} | ${screens} |`,
      );
    return `${["| Bundle | For | Slices the other screens use |", "|---|---|---|", ...rows].join("\n")}\n\n`;
  } catch {
    return "";
  }
}

// The reading rules come first and word for word: in the December 2026
// benchmark agents broke the same rules in AGENTS.md (median 6 read turns,
// folder listings in every run, one run in ai/tooling/) and kept them when
// they came as an instruction. This file is that instruction in Claude Code,
// Codex, Cursor and the rest.
const PROJECT_AGENTS_SECTION = `${MARKER_START}
## Once UI

Work in as few turns as you can. Before writing Once UI code, read every file you need in one step, by path, with all the read calls in that one turn and no folder listings: \`${PKG}/AGENTS.md\`, the one bundle below that fits the task, \`${PKG}/ai/components/<Name>.md\` for each component it lacks, and the project files you will change. Read one bundle, never two. Never open \`${PKG}/ai/tooling/\`: it is for tools. Then write every file of the app in your final reply, each under its path, including any file you described or planned earlier.

${bundleTable()}Before the first screen, give the product its house look once on the root \`ThemeProvider\` (tinted \`neutralSeed\`, one \`brandSeed\`, \`solid: "inverse"\`, page and surface backgrounds, a heading face): \`${PKG}/AGENTS.md\`. New signed-in app: \`${PKG}/ai/starters/app/README.md\` has the copy command. In Next.js, import \`LayoutProvider\` from \`@once-ui-system/core/next\`. A bare number on a size prop is px (\`width={20}\` is 20 px, not 20rem): write rem as a string, \`width="20rem"\`. Validate with \`npx once-ui-validate-ai-code <file.tsx>\`. React Native: read \`node_modules/@once-ui-system/native/AGENTS.md\` instead.
${MARKER_END}
`;

function parseArgs(argv) {
  return {
    force: argv.includes("--force"),
    dryRun: argv.includes("--dry-run"),
  };
}

function findProjectRoot(startDir = process.cwd()) {
  let dir = path.resolve(startDir);

  while (true) {
    const pkgPath = path.join(dir, "package.json");
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
        if (pkg.name !== "@once-ui-system/core") {
          return dir;
        }
      } catch {
        // keep walking
      }
    }

    const parent = path.dirname(dir);
    if (parent === dir) {
      break;
    }
    dir = parent;
  }

  return path.resolve(startDir);
}

function upsertMarkedSection(existing, section, force, title = "AGENTS.md") {
  if (existing.includes(MARKER_START) && existing.includes(MARKER_END)) {
    if (!force) {
      return {
        content: existing,
        changed: false,
        reason: `${title} already contains Once UI harness section`,
      };
    }

    const start = existing.indexOf(MARKER_START);
    const end = existing.indexOf(MARKER_END) + MARKER_END.length;
    // The section ends in a newline and so did what followed the old one;
    // keep one of them, or every --force run adds a blank line.
    const rest = existing.slice(end).replace(/^\r?\n/, "");
    return {
      content: `${existing.slice(0, start)}${section}${rest}`,
      changed: true,
    };
  }

  if (existing.trim().length === 0) {
    return {
      content: `# ${title}\n\n${section}`,
      changed: true,
    };
  }

  return {
    content: `${existing.trimEnd()}\n\n${section}`,
    changed: true,
  };
}

/** Does this CLAUDE.md already pull AGENTS.md in through an import? */
function importsAgentsMd(content) {
  return /^\s*@(?:\.\/)?AGENTS\.md\s*$/m.test(content);
}

/**
 * Write `content` to `relativePath`. A whole file the tool owns (the Cursor
 * rule) is never overwritten without `--force`; a marked-section upsert
 * (`upsert: true`) only ever adds or replaces its own section, so it writes.
 */
function writeFile(root, relativePath, content, { dryRun, force, upsert = false }) {
  const target = path.join(root, relativePath);
  const exists = fs.existsSync(target);

  if (exists) {
    const current = fs.readFileSync(target, "utf8");
    if (current === content) {
      return { path: target, status: "unchanged" };
    }
    if (!force && !upsert) {
      return { path: target, status: "skipped", reason: "already exists (use --force)" };
    }
  }

  if (dryRun) {
    return { path: target, status: "would-write" };
  }

  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, content, "utf8");
  return { path: target, status: exists ? "updated" : "created" };
}

/** Upsert the harness section into one instructions file at the project root. */
function writeInstructions(projectRoot, file, options) {
  const target = path.join(projectRoot, file);
  const existing = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : "";

  if (file === "CLAUDE.md" && importsAgentsMd(existing)) {
    return { path: target, status: "unchanged", reason: "CLAUDE.md already imports AGENTS.md" };
  }

  const result = upsertMarkedSection(existing, PROJECT_AGENTS_SECTION, options.force, file);
  if (!result.changed) {
    return { path: target, status: "unchanged", reason: result.reason };
  }
  return writeFile(projectRoot, file, result.content, { ...options, upsert: true });
}

function run({ cwd = process.cwd(), force = false, dryRun = false } = {}) {
  const options = { force, dryRun };
  const projectRoot = findProjectRoot(cwd);
  const cursorRuleTemplate = fs.readFileSync(
    path.join(PACKAGE_ROOT, "agent", "once-ui-codegen.mdc"),
    "utf8",
  );

  const results = [
    writeInstructions(projectRoot, "AGENTS.md", options),
    writeInstructions(projectRoot, "CLAUDE.md", options),
    writeFile(projectRoot, ".cursor/rules/once-ui-codegen.mdc", cursorRuleTemplate, options),
  ];
  return { projectRoot, results };
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  const { projectRoot, results } = run(options);

  console.log(`Once UI agent harness setup (${options.dryRun ? "dry run" : "applied"})`);
  console.log(`Project root: ${projectRoot}`);
  for (const result of results) {
    const suffix = result.reason ? ` (${result.reason})` : "";
    console.log(`- ${result.status}: ${path.relative(projectRoot, result.path)}${suffix}`);
  }

  if (!options.dryRun) {
    console.log(
      "\nNext: open a .tsx file and ask your agent to build Once UI — it should load the harness from node_modules/@once-ui-system/core/ai/",
    );
  }
}

// Importable for tests; the CLI runs only when this file is invoked directly.
if (require.main === module) main();

module.exports = {
  MARKER_START,
  MARKER_END,
  PROJECT_AGENTS_SECTION,
  findProjectRoot,
  importsAgentsMd,
  run,
  upsertMarkedSection,
  writeFile,
};
