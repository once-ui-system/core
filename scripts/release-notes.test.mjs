import assert from "node:assert/strict";
import { test } from "node:test";
import { sectionFor } from "./release-notes.mjs";

const log = `# Changelog

## [Unreleased]

### Added
- Next thing.

## [3.7.1] - 2026-12-17

### Fixed
- A patch fix.

## [3.7.0] - 2026-12-16

Minor. The summary.

### Added
- A feature.

[3.7.0]: https://example.com/3.7.0
`;

test("returns one version's section without its heading", () => {
	assert.equal(sectionFor(log, "3.7.1"), "### Fixed\n- A patch fix.");
});

test("reads the last section to the end and drops link definitions", () => {
	assert.equal(
		sectionFor(log, "3.7.0"),
		"Minor. The summary.\n\n### Added\n- A feature.",
	);
});

test("a missing version gives null, and dots are not wildcards", () => {
	assert.equal(sectionFor(log, "3.8.0"), null);
	assert.equal(sectionFor(log, "3x7x1"), null);
});
