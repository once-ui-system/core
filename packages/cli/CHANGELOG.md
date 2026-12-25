# Changelog

Changes to `@once-ui-system/cli`. Releases are tagged `cli-vX.Y.Z`.

## [Unreleased]

## [0.6.0] - 2026-12-26

### Security

- What the server or the registry sends is checked before it names a file, a URL or a
  line of code: `brand new`'s candidate numbers, the version `migrate` downloads its
  codemod for, and the seed `brand pull` writes into `once-ui.config`.

### Fixed

- `once-ui login` on Windows opens the whole link. `cmd` cut it at the first `&`, so
  the page said the link had expired.

### Added

- **`once-ui create --without newsletter`** leaves out a slice a surface brings by
  default. The Stack builder already wrote it into the command it hands out, which the
  CLI refused as an unknown option.

## [0.3.0] to [0.5.0]

### Security

- **tar 8.** The CLI's only dependency moves from tar 7, which has 19 high advisories,
  to tar 8.1. tar 8 needs Node 22, so the CLI now requires Node 22 or later. `create`
  now extracts the scaffold by passing the response stream to tar as `input`.

### Added

- **`once-ui create --payments managed|direct`** picks how the billing slice sells:
  Stripe Managed Payments (the default, Stripe is the merchant of record and handles
  tax) or `direct`, your own Stripe account and your own tax.
- **`once-ui create --targets desktop,mobile`** ships the app to macOS, Windows and
  Linux (Electron) and to iOS and Android (Capacitor) as well as the web. Both shells
  load the deployed site, so `--targets` needs `--url`; `--app-id` sets the bundle id.
- **`once-ui create --locales en,hu`** sets the app's languages, default first. Two or
  more add language URLs (`/hu/...`) and a language switcher (the Languages slice).
- **`once-ui brand new | list | pull`** and **`once-ui create --brand`** bring Brand Kit
  brands into apps: generate one from a description (Pro and Indie, `--pick` to choose
  without a prompt) or use a saved one, and its logo, icons, exact colour (`brandSeed`),
  heading font and name are written in.

## [0.2.0]

### Added

- **`once-ui login` signs in through the browser.** It opens once-ui.com, where you
  check a code and approve the machine; no token to copy. `--no-browser` prints the
  link for machines without one. `--token`, a piped token and `ONCE_UI_TOKEN` still
  work for CI.
- **`once-ui update`** brings added blocks up to the registry's current version,
  replacing files you haven't touched and keeping the ones you edited (`--force`
  replaces them too, `--dry-run` shows what would change). It also works in projects
  whose blocks were added before 0.2.
- **`once-ui migrate 3.0`** rewrites a project for Once UI 3.0 in one command (and
  `migrate 2.0` for 1.x projects). It runs the codemod from the newest 3.x release on
  npm, prints every change and the lines to fix by hand, and names the install to run
  next. `--dry-run` only prints.
- **`once-ui whoami`** shows the account and what its plan unlocks.
- **`once-ui.lock.json`** records what `add` installed, so `update` can tell your
  edits from the registry's.

### Fixed

- **`add` installs packages, not import paths.** A block importing
  `@once-ui-system/core/code` or `next/image` made npm fail on a package of that
  name; app-local imports such as `@/utils/dev-logger` were tried as packages too.
- **Blocks that need icons beyond the built-in set render them.** `add` writes
  `blockIcons.ts` and registers it in your `IconProvider`.
- **Blocks show their images.** `add` downloads the images and videos a block uses
  (avatars, covers, textures) into `public/`; 107 blocks showed broken images before.
  Files already there are kept.
- **A file two blocks share is written once**, not reported as skipped the second time.

### Changed

- **`logout` revokes the token** on the server instead of only deleting the local copy.
