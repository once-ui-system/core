# Changelog

All notable changes to `@once-ui-system/core` are documented in this file. It is the
source of truth for release content going forward — GitHub release notes and any
published changelog pages are generated from it, not the other way around.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
version numbers follow the criteria defined in [RELEASING.md](RELEASING.md).

Entries before 1.7.13 are reconstructed from GitHub releases and git history and may be
incomplete; reconciling them against actual npm release history is a scheduled roadmap
item (see `ROADMAP.md`, Week 4).

## [Unreleased]

### Added

- blocks' `AppShell` can draw the notification bell on phones, between Help and the avatar: add `"notifications"` to `phone.topBar` and drop the bell from your own `main.header`. The `notifications` adapter takes `href` for an app whose bell opens a page instead of a `panel`, in the rail too.
- `app.wordmark` in blocks' `app.json` (one path, or `{ light, dark }`): the shell and the sign-in screens show the drawn wordmark beside the mark instead of setting the name as text.

### Changed

- On phones the avatar in blocks' `AppShell` top bar ends in line with the page's cards; it sat 4px further in.

### Fixed

- `AccordionGroup` with a `background` or `border` in the `split` and `cards` looks follows the rows' rounded corners, and `gap` no longer pulls the joined rows of `split` apart.
- `InfiniteScroll` no longer ends the list for good when a page fails to load: it says so and shows a "Try again" button. Its words are `labels`, and follow `locale`.
