#!/usr/bin/env node
/**
 * Prints one version's section of a Keep a Changelog file, without its
 * heading, for the GitHub release body:
 *
 *   node scripts/release-notes.mjs CHANGELOG.md 3.7.0
 *
 * Exits 1 (printing nothing) when the file has no `## [version]` section, so
 * the caller can leave the release as it is.
 */
import { readFileSync } from "node:fs";

export function sectionFor(text, version) {
	const lines = text.split("\n");
	const escaped = version.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
	const start = lines.findIndex((line) =>
		new RegExp(`^## \\[${escaped}\\]`).test(line),
	);
	if (start === -1) return null;
	let end = lines.findIndex((line, i) => i > start && /^## /.test(line));
	if (end === -1) end = lines.length;
	// Link reference definitions ([3.7.0]: https://…) belong to the file, not the section.
	const body = lines
		.slice(start + 1, end)
		.filter((line) => !/^\[[^\]]+\]:\s/.test(line))
		.join("\n")
		.trim();
	return body || null;
}

if (import.meta.url === `file://${process.argv[1]}`) {
	const [file, version] = process.argv.slice(2);
	if (!file || !version) {
		console.error("usage: release-notes.mjs <CHANGELOG.md> <version>");
		process.exit(2);
	}
	const section = sectionFor(readFileSync(file, "utf8"), version);
	if (!section) process.exit(1);
	process.stdout.write(`${section}\n`);
}
