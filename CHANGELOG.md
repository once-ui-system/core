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

## [3.14.0] - 2027-01-02

An app can have its own strongest text colour in place of white, page headers share one look and fit on one row on phones, and lines and blocks on a `Scrubber` stay under the cursor. Released with blocks 3.14.0, which needs core 3.13 or later, foundations 3.12.0 and native 0.2.0-beta.10. fx stays at 3.8.1 and cli at 0.6.0.

### Added

- `style.ink` in the config, and in a `StyleScope`'s `config`: your own strongest text colour per theme, such as an ivory in place of white (`{ dark: "#F6F0E2" }`). `solid: "contrast"` buttons follow it. Unset, nothing changes.
- native: `typography` on `ThemeProvider` and in a `StyleScope`'s `config` sets your own type scale, in the shape of core's. `Text` and `Heading` take `letterSpacing`, `uppercase` and `maxWidth`.
- native: `PageTabs`, a row of tabs that are screens with routes of their own. `PieChart` takes `sort`, and a very small share keeps a slice you can see.
- blocks' `AppShell` takes `pageHeader`, the look of every page header, the ones drawn from the nav too: `titleClassName`, `titleVariant`, `maxWidth` and `compactActions`.
- blocks' `AppPageHeader` takes `compactActions`, which shows only the icon of its buttons on phones, and `onTabSelect` with `pending`, to show that a `?tab=` view is on its way.

### Fixed

- `Scrubber`: the hover line, the playhead and a dragged block stay under the cursor. They were drawn one frame late.
- `Table`: rows with `onRowClick` can be reached with Tab and opened with Enter. A row with a link in one of its cells keeps that as its stop.
- blocks' page header: the page no longer moves down when a header it draws itself, or that header's tabs, arrive after the server's HTML. The bar keeps their height free.
- blocks' page header on phones: a short title leaves its room to the actions, so they stay on one row at 320 px.

## [3.13.0] - 2027-01-01

Pages in blocks' `AppShell` can have a header, and the type scale can be set from the config. Sidebars are right from the first paint and show when their list goes on. Apps can also have optional sounds for messages and notifications. Released with blocks 3.13.0, which needs core 3.13, foundations 3.11.0 and native 0.2.0-beta.9. fx stays at 3.8.1 and cli at 0.6.0.

### Added

- blocks' `AppShell` has a page header: `AppPageHeader` puts a page's title, info card, status, tabs and actions in a bar that stays at the top of the surface, and `AppPageActions` adds buttons to the one a section already draws. In app.json, `"header": true` gives every page one named by its nav entry, and a nav entry's `tabs` and `info` fill it. Apps without these keys look the same.
- `style.typography` in the config, and in a `StyleScope`'s `config`: weight, size, line height and letter spacing per text style (`display.xl`, `body.m`), with `m` and `s` for narrower screens. `ThemeInit` renders it on the server.
- `Text` and `Heading` take `letterSpacing` (a step such as `"wide"`, or a length), `uppercase` and `maxWidth` (`"65ch"`).
- foundations: letter spacing is a variable, `--letter-spacing-<family>-<size>`, with six named steps. `--font-display-weight-<weight>` changes display type alone; `--font-weight-display-<weight>` stays every family's fallback. `code` can have its own `--font-size-code-<size>` and `--line-height-code-<size>`.
- native: `LabelsProvider` translates the words components write themselves, with packs for Hungarian, German, French, Spanish and Arabic (`@once-ui-system/native/locales/hu`). `BarChart` and `LineChart` series take a `label` and a `format`.
- Optional sounds, from the new entry `@once-ui-system/core/sounds`: `SoundProvider`, `useSounds`, `useSoundViewing` and `SoundSettings`, with four short sounds (message, notification, success, error) or your own files. Off until a person turns them on, and nothing loads before. They stay quiet about the conversation on screen, several at once make one sound, and only one tab plays.
- `PieChart` takes `sort`: slices and legend largest first, each row in its own colour.

### Changed

- foundations: the display styles' letter spacing sits at zero specificity, so any `letter-spacing` of your own on the same element wins.
- `SidebarContent` shows when its list goes on: the edge fades while there is more above or below, and a small arrow at the bottom scrolls on. On a short window a sidebar could end exactly between two rows and look complete. Every `Sidebar` and blocks' `AppShell` get it without a prop.

### Fixed

- `PieChart` draws every value above zero. A very small share disappeared into the gap between a ring's slices; it now gets at least 2px.
- `Sidebar` no longer shows for a moment on phones while the page loads. The server's HTML holds it, as the server can't know the screen, and it stayed until the script ran; CSS now hides it below `mobileBelow` from the first paint.
- blocks' `AppShell` without `saved`: a sidebar left open comes back open after a reload. It came back as a rail every time. Pass `saved` where the page is rendered per request, so the first paint has it already.
- `TabBar`'s floating and glass looks: the selected tab's corners run parallel to the bar's.

## [3.12.1] - 2026-12-31

Fixes for sign-in and other forms. Released with blocks 3.12.1, which every app that uses `AuthFlow` should take, fx 3.8.1 and native 0.2.0-beta.8. foundations stays at 3.10.0 and cli at 0.6.0.

### Added

- `Form` takes a `method`. With an `onSubmit` and no `action` it is `post` by default; blocks' `AuthFlow` uses it too.
- native: `RadialGauge` and `LinearGauge` with core's props.
- native: bottom sheets (`Dialog`, and `Drawer` with `side="bottom"`) close when pulled down by the bar or header, and a bottom `Drawer` shows that bar.

### Changed

- blocks' `AppShell`: More on phones no longer repeats the bell and the avatar when the top bar shows them, nor the app's logo in an app without workspaces. `phone.moreFoot` still puts any of them back.

### Fixed

- blocks' `useSettingsDialog`: Next.js's `useSearchParams` follows the URL when the dialog opens, switches section or closes. It kept the old `?settings=`, so an app that syncs the dialog with its router could not close it. `useSearchParams()` now returns a new object at each of these steps: an effect should depend on the value it reads (`searchParams.get("tab")`), not on the whole object. An app with its own effect that opens the dialog from the address should drop it and pass `useSettingsDialog({ searchParams })`.
- `ToggleButton` and `NavItem` inside a `Kbar` trigger no longer put a button inside a button.
- blocks' `AuthFlow`: Enter in the password field signs in. It opened "Forgot password?" instead.
- Buttons that components draw themselves no longer submit the form around them: `NumberInput`'s steppers, `DatePicker`'s arrows, the clear buttons in `Select` and `ColorInput`, the close button of a `Dialog`, and the rest. Your own `Button` or `IconButton` with an `onClick` and no `type` still submits, like a native button, and now warns about it in development.
- fx' `CountFx` with `effect="roll"` keeps its digits when `value` changes before the roll has finished. The run cut short was laid out with all its decimals, so 37 could show as 36.4443….

## [3.12.0] - 2026-12-30

People can arrange their own sidebar, and More on phones opens a page of tiles. Also many fixes to tooltips, menus, dialogs and right-to-left pages. Released with blocks 3.12.0, which needs core 3.12, and native 0.2.0-beta.7. It includes everything listed under 3.11.1, which was not published to npm; neither were blocks 3.11.0 and native 0.2.0-beta.6. foundations stays at 3.10.0, fx at 3.8.0 and cli at 0.6.0.

### Added

- blocks' `AppShell`: people can arrange their own sidebar. With `nav.customize` in app.json, Customize sidebar, the sidebar's last row, reorders rows, moves them under More and fills the phone tab bar's slots. `"more": true` on a row starts it under More for everyone. The choices are kept in a cookie; pass `savedNav={parseAppNavLayout(…)}` so the first paint has them. Both are off until an app sets them.
- `TabBarMore` takes a `header` above its tiles, and blocks' `AppShell` a slot for it, `phone.moreHeader`: the one link people open More for, such as their live site.

### Changed

- Links to other sites use `rel="noopener"` instead of `noreferrer`, so visits between your sites no longer count as "direct" in analytics. Browsers send only the site's address by default, not the page. Pass `rel="noopener noreferrer"` on a link to send nothing.
- `Calendar`'s month view shows the days outside the month with a quieter number instead of a grey fill.
- `TabBarMore`, and so More on phones in blocks' `AppShell`, opens the page of big tiles, two to a row with coloured icons and a search field, instead of the bottom sheet. `look="sheet"`, app.json `phone.moreLook: "sheet"`, or `columns` of 3 or 4 keep the sheet. The page takes keyboard focus, and closes when a link in the bar is tapped or the bar goes away.
- `TabBar` gives its labels more room. The space above the icon and below the label is even, the highlight of a floating bar is wider with rounded corners instead of half circles, and labels are 10px at one weight, so the words no longer grow when a place is selected. "Szerződések" now fits a five-item bar on a 375px phone.
- blocks' `AppShell`: an app with no `main.header` of its own ends the phone's top bar with Help, the bell and the avatar, without `phone.topBar`.
- In development, a tooltip whose label is longer than 60 characters logs a warning that points to `<Tooltip content>`.

### Fixed

- `wrap` in a breakpoint object works: `<Row s={{ wrap: true }}>` wraps on phones, and `wrap: false` stops a wrapping row. It wrote a class that does not exist.
- Closing a `Dialog` or `Drawer` that was opened from a menu, a submenu, a context menu or a hover card puts keyboard focus back on the button that opened the menu. It was lost with the menu.
- A folded sidebar's `NavGroup` menu closes when you pick a row, and keyboard focus stays on the group when the rail opens.
- Right-to-left pages: `NumberInput`'s steppers no longer cover the value, `ColorInput` shows its code in order and under its label, menu labels and floating field labels start on the right, and the arrow keys and chevrons of `FileTree` follow the reading direction.
- `Dialog` and `Drawer` with a title no longer cut the focus ring off the top of their first field.
- Hovering a button with a `tooltip`, or any `HoverCard` trigger, no longer flashes the browser's scrollbar on a page that fits its window. The card waited to be placed 6px below the page's edge for a frame or two, which also moved the page by the scrollbar's width.
- While a dialog, drawer or dropdown locks page scroll, a field outside it types spaces and moves its caret again. A support chat or a comment open over a dialog lost those keys, also from its own shadow DOM. Everything inside a `data-overlay-exempt` element keeps its keys.
- Opening a date field, `Select`, color field or any other `Dropdown` closes the one that was open, also when it opens through its `open` prop. Two calendars could stay open side by side. A panel stays open under the ones inside it, such as a calendar under its month list, or a `Dropdown` with another in its panel, which used to close.
- A long web address or token in `Feedback` wraps inside its box.
- Long text in a tooltip or a hover card no longer runs across the window and off both sides. A `tooltip` on `IconButton` and `Icon` wraps at 18rem and a `HoverCard` at 32rem (`maxWidth` changes it), and both stay 8px inside the window. A card opened to the left or right goes above or below when neither side has the room, and `placement="cursor"` stays in the window and starts at the pointer, not in the corner.

### Native 0.2.0-beta.7

- `Sparkline`, `PieChart` and `BreakdownList`, and `valueFormat` and `locale` on `BarChart` and `LineChart`.

## [3.11.1] - 2026-12-29

A menu highlights one item at a time, whether you use the mouse or the keyboard. Released with blocks 3.11.0, which gives every sign-up link one rule, and native 0.2.0-beta.6. The additions below are in blocks; foundations stays at 3.10.0, fx at 3.8.0 and cli at 0.6.0.

### Added

- blocks' `AuthFlow` names the plan a visitor picked. Declare `auth.plans` in app.json, link with `authHref(spec, "sign-up", next, "pro")`, and the sign-up says "You picked Pro, $128 a year. Checkout comes next." and goes on to the plan's page.
- `authViewFrom(searchParams)` in blocks: the view a sign-in link asks for. `?signup` with or without a value, `?state=signup` and `?mode=signup` all open sign-up. Pass the page's query to `AuthFlow` as `search` and the server draws the right form at once.

### Fixed

- A menu highlights one item at a time, shared by mouse and keyboard. The arrow keys go on from the item the mouse points at and its hover goes away, Enter picks what is highlighted, and the mouse takes over again when it moves, not when the list scrolls under it. The outline shows for the keyboard only. `Dropdown`, `Submenu`, context menus, `Select`, `Combobox` and `Kbar`.
- Typing fast on a slow machine no longer throws "Maximum update depth exceeded" and drops letters. `Input` and `Textarea`, and every field built on them: `ColorInput`, `Combobox`, `ChatComposer`.

### Native 0.2.0-beta.6

- `NotificationBell`, `NotificationPanel` and `NotificationRow`: the bell opens a bottom sheet.
- `AccordionGroup` in the web's four looks, and `titleVariant` on `Accordion`.

## [3.11.0] - 2026-12-28

Links in Markdown and in interfaces an agent composes load on press only, dropdowns no longer flash the page's scrollbar, and `SplitView` gets a gap divider for rounded panels. Core only: foundations and blocks stay at 3.10.0, fx at 3.8.0 and cli at 0.6.0.

**Check when you upgrade:** on Next.js, take `LayoutProvider` from `@once-ui-system/core/next`, or use `nextAdapters`, rather than a `Link` adapter of your own.

### Added

- `SplitView` takes `divider="gap"`: an 8px gap with a short grip on hover, focus and drag, for panels that are rounded cards. The default hairline runs their full length, past the corners.
- `createOgImageRoute` takes `baseURL`, the app's own address. Logo and `image=` paths resolve against it instead of the request's host. Set it when you host the app yourself.

### Changed

- Links in `Markdown`, `StreamingMarkdown` and the runtime catalog are no longer prefetched by Next.js: they load when someone presses them. Your own `SmartLink`, `Button` and MDX links prefetch as before.
- The handlers behind `createOgFetchRoute` and `createOgProxyRoute` answer 403 to a router's or browser's prefetch.
- A selected block in `Scrubber` is filled with a stronger step of its own soft colour, in both themes. It was near navy in dark mode, and paler than the blocks around it in light mode.

### Fixed

- Opening a `Dropdown` no longer flashes the page's scrollbar for a frame where scrollbars take up room (Chrome on Windows). The panel is placed before it first paints, and a panel still waiting for its place no longer makes the page scrollable. A dropdown opened again after another one could also show for a frame in the wrong place.
- `QuoteShare` checks the address an action's `href` returns the way every other link does, and opens nothing for a scheme such as `javascript:`.

## [3.10.0] - 2026-12-27

A third surface style: with `surface="glass"` everything that floats over the page turns into liquid glass. The app shell's phone header can end with Help, the bell and the avatar, apps can show their drawn wordmark, and the thin scrollbar shows only on hover. Released with foundations 3.10.0, blocks 3.10.0 and native 0.2.0-beta.5; fx stays at 3.8.0 and cli at 0.6.0.

**Check when you upgrade:** scrolling boxes show their thin scrollbar only on hover or keyboard focus. `scrollbar="default"` gives a box the browser's own.

### Added

- `surface="glass"`: a third surface style beside `filled` and `translucent`. Cards and panels look as they do with `translucent`; what floats over the page turns into liquid glass: Dropdown, Select, ContextMenu, Submenu, Dialog, Drawer, Toast, Kbar, MegaMenu, QuoteShare and a hovered Sidebar or Nav rail. Chromium bends the page at the rim; Safari and Firefox show the same glass without the bend. The tint keeps text at 4.5:1 whatever is behind, and people who ask for less transparency or more contrast get solid panels. The other two styles look as before. StylePanel's Surface row has the option.
- `background="floating"` on Flex, Row, Column and Grid: for a header or toolbar of your own that floats over the page. It is the plain surface, and glass when the app's surface style is `glass`.
- blocks' `AppShell` can draw the notification bell on phones, between Help and the avatar: add `"notifications"` to `phone.topBar` and drop the bell from your own `main.header`. The `notifications` adapter takes `href` for an app whose bell opens a page instead of a `panel`, in the rail too.
- `app.wordmark` in blocks' `app.json` (one path, or `{ light, dark }`): the shell and the sign-in screens show the drawn wordmark beside the mark instead of setting the name as text.

### Changed

- On phones the avatar in blocks' `AppShell` top bar ends in line with the page's cards; it sat 4px further in.
- The thin scrollbar (`scrollbar="minimal"`, the default of every scrolling `Flex` and `Grid`, and of `Sidebar` and `Textarea`) shows only while the pointer is over the box, or while the keyboard focus is on or in it. Its room stays, so nothing shifts, and touch screens keep it visible. Firefox draws its own scrollbar as before.

### Fixed

- `AccordionGroup` with a `background` or `border` in the `split` and `cards` looks follows the rows' rounded corners, and `gap` no longer pulls the joined rows of `split` apart.
- `InfiniteScroll` no longer ends the list for good when a page fails to load: it says so and shows a "Try again" button. Its words are `labels`, and follow `locale`.

### Native 0.2.0-beta.5

- `NavItem` and `NavGroup` take `menu` and rename in place (`onRename`, `renameValue`, `renaming`, `onRenamingChange`), as on the web: a "…" button on the row, and a long press on an item. `Nav` takes `actionLabels` for the words.
- `Accordion` takes `action`, `NavItem` takes `prefix` and `suffix`, `NavGroup` takes `badge` and `indicator`.
- `surface="glass"` is accepted and drawn as `translucent`.
- `Input` and `ChatComposer` no longer show Chrome's focus ring inside their own border on react-native-web.

## [3.9.1] - 2026-12-26

### Fixed

- `FillScreen` and `ChatScreen` no longer import `clsx`, which core doesn't install: an app without `clsx` of its own failed to build with 3.9.0 when it used either one.

## [3.9.0] - 2026-12-26

A full chat screen: `ChatScreen` pins the composer, opens at the newest message and holds on phones, and `FillScreen` does the same for split pages such as an inbox. Rows in `Nav` and `FileTree` get menus and renaming in place, `Kbar` gets tabs and previews, articles get `QuoteShare` and `ReadingProgress`, and menus and dialogs read by depth instead of a drawn line. Released with foundations 3.9.0, blocks 3.9.0, cli 0.6.0 and native 0.2.0-beta.4; fx stays at 3.8.0.

**Check when you upgrade:** `Markdown` and AI-built screens no longer load images from other sites unless you pass `allowImage`, and `AccordionGroup` has a new default look (`variant="outline"` keeps the old one).

### Security

- `Markdown` and `StreamingMarkdown` load images only from the app's own site by default: a path without a query. An image on another site becomes a link with its alt text, and a video or YouTube URL never plays. Before, `![](https://any-host/a.mp4?d=…)` in text a model was talked into writing made the browser call that host with no click. Pass `allowImage` to allow the hosts you trust; an app that shows remote images in Markdown needs it.
- The runtime catalog (`CatalogRenderer`, json-render and A2UI) loads images and videos only from the app's own site by default too, in Once UI's catalog and in A2UI's basic one, audio included. A refused one is reported to `onIssue`. `createOnceComponents`, `createOnceA2uiCatalog` and the new `createOnceBasicCatalog` take `allowImage`; an app whose agent shows images from a CDN needs it.
- `StyleScope` and `ThemeInit` check the names they write into their stylesheet (font roles, scale steps) as they already checked the values, so a stored config cannot close the rule. `Logo` and `Kbar` pass `href` through the same check as every other link.

### Added

- `ChatScreen`: a whole chat page. The message list, a composer pinned above the safe area, a centred reading column (`contentMaxWidth`) and a side panel that becomes a bottom sheet on phones; `useChatScreen()` opens it from any button inside. `empty` and `footnote` fill the rest.
- `FillScreen`: a page that fills its pane and never scrolls whole, while each pane in it scrolls alone, such as an inbox list beside its thread. blocks' `AppShell` fits both screens to the window, phones included.
- `ChatMessage` takes `variant="answer"` (no bubble, full width, a small avatar beside the name) and `reactions`. `ChatMessageList` takes `contentMaxWidth`, opens at the newest message even when images settle late, and keeps your place when older messages load above.
- `A2uiAnswer` and `a2uiReply` (`@once-ui-system/core/catalog/a2ui`): an interface an assistant built, drawn as its answer in a chat. A press in it comes back as the next message.
- `Kbar` takes `anchor="trigger"` (it drops from its button like a menu), `tabs` (one per section), `queryItem` (an action made from what was typed), `preview` (a pane that draws the active item) and `shortcut={false}`.
- `Input` takes `glow`: a brand-to-accent light around the border that brightens on focus, for a page's one key field. It holds still under reduced motion.
- `NavItem` and `NavGroup` take `menu`: the row's own actions as Options, behind a "…" button that shows on hover and keyboard focus, and always on touch. `FileTree` takes `renderMenu` for the same, which a right-click, Shift+F10 and the Menu key open too.
- Rename in place: with `onRename` on `NavItem`, `NavGroup` or `FileTree`, a double-click, F2 or Rename in the menu turns the name into a field. Enter saves, Escape cancels; a file's extension is left out of the selection. `renaming` (`renamingId` on `FileTree`) starts it from your code. The words come with the locale packs, under `rowActions`.
- `Accordion` takes `action`: a control beside the header but outside its button, so a press on it does not toggle.
- `QuoteShare`: select a passage of an article and a small toolbar offers to copy it as a quote, with its author and link, or to open the device's share menu. `actions` adds your own buttons, such as a social network. Tab moves into it from the selection; code blocks and form fields are left alone.
- `ReadingProgress`: a thin bar along the top of the window that fills as an article is read. `target` (a ref or a selector) says what the article is, so comments and related posts below it don't count; without it the whole page does. It follows the reading direction and is hidden from screen readers.
- `AccordionGroup` takes `variant`: `"split"` (the new default) is one joined panel whose open row slides apart from the rest, `"cards"` gives every row its own card and lifts the open one, `"lines"` has no box, only hairlines, and `"outline"` is the look it had before.
- `Schema` takes `logo` with `as="organization"`: the field Google reads for the logo beside a site's name. A path is put on `baseURL`.
- `MegaMenu` takes `panelTransition`: how the open panel changes when the pointer moves to another group. `"scale"` (the default, as before) fades the new panel in from a little smaller, `"fade"` crossfades the two at once, `"slide"` moves the content sideways in the direction you moved while it crossfades, and `"none"` swaps at once. Reduced motion always fades.
- `Sidebar` takes `mobileSize`: how large its drawer is on a phone. `"full"` covers the screen edge to edge, safe areas included, for an app whose list is a screen of its own.

### Changed

- `AccordionGroup` looks different by default: the `split` variant, roomier rows (`size` defaults to `l`), and answers in `body-default-m` and a softer colour. Pass `variant="outline"` to keep the old box.
- Menus hover with one highlight that slides to the row under the pointer, as SegmentedControl's pill slides, instead of each row fading its own fill in. It moves in 140 ms, appears in place when the pointer enters and leaves with it, turns red on a danger row, and only fades under reduced motion. Dropdown, Select, ContextMenu and Submenu lists get it from their panel; keyboard focus keeps the row's own fill and ring, and touch shows no hover.
- Floating panels read by depth instead of a drawn line. Menus, selects, context menus, submenus and dialogs swap the solid grey border for a faint alpha hairline (`neutral-alpha-weak`) and the new `--shadow-floating` token: a lit top edge and a deep, soft shadow in dark mode, a soft lift in light mode. Menus had no shadow at all before. foundations adds `--shadow-floating` for each theme.

### Fixed

- `FileTree` with `checkable` draws its checkbox at 16px in every app. In some builds the 20px size of `Checkbox` won, depending on which stylesheet loaded last.
- `EmojiPicker` puts each emoji under the right tab. Animals held 13 and food 15, with dogs, pizza and most of the rest under objects; they now follow gemoji's own categories (151 and 133). People and hands sit with the smileys. Search also matches short names and tags, so "tada" and "happy" find something.
- `Dialog`, `Submenu` and `Kbar` opened inside a `StyleScope` (or a section with its own `data-theme`) keep its look. They are drawn in the page's body and came in the page's colours, as `Drawer` and `Dropdown` no longer did.
- A `Mascot` inside a button or link no longer swallows the click. Its poke redrew the body on press, so pressing the face did nothing and only the edge of the button worked.
- `AppShell` (blocks): rows in a nav section without a label sit as close together as rows in a labelled one. They were 2px further apart.
- Breakpoint sizes (`m={{ maxWidth: "100%" }}`, `s={{ minHeight: "20rem" }}`, `aspectRatio`) are in the first paint. They were applied after hydration, so a phone drew the desktop size and then moved, in `HeroSection` and `CtaSection` too. `Flex` and `Grid` now write them as a class that reads the value inside the media query. Numbers and CSS lengths for spacing and offsets still wait for hydration; spacing tokens never did.
- A `StyleScope` with its own `theme` keeps its `pageBackground`, `surfaceBackground` and seeds inside an app that sets them too. The app's rule used to win there.
- `LineChart`, `BarChart` and `LineBarChart` with a legend at the top: the grid's vertical lines stop under the legend instead of running through its words.
- `Table` with `selectable` and `onRowClick`: ticking a row no longer clicks it too, and neither does a press beside the box.
- `once-ui-validate-ai-code` no longer asks for loading and error states on a server page that only awaits its locale or translations.
- The typography docs say which variable sets body weight: `--font-body-weight-default`. `--font-weight-body-default` is a plain value no text class reads.
- blocks: the Help and account menus in `AppShell` no longer draw a horizontal scrollbar on Windows, and stay readable beside a narrow rail.
- `ChatMessageList`'s jump button sits above the bottom edge instead of being cut off by it, and has a background, so messages don't show through.
- A quote in `Markdown` and `StreamingMarkdown` at chat size is a line down the side, not the article's centred pull quote with rules above and below.
- `Input`'s `prefix` and `suffix` count their 12px from the field's outer edge, so a small button inside a default field has the same space at the side as above and below. It was 1px wider at the side. In RTL they keep that space too, instead of touching the edge. `Textarea` the same.
- blocks: `OAuthConsentNotice` with `danger` has a level-1 heading like its other states, so an app's OAuth error page has an h1.

### Native 0.2.0-beta.4

- **Security:** `Markdown` loads no remote image by default; one becomes a link with its alt text. `allowImage` opens the hosts an app trusts.
- `ChatScreen` and `useChatScreen`: a whole chat page whose composer rises with the keyboard, with no `KeyboardAvoidingView`, and whose side panel becomes a bottom sheet on a phone.
- `ChatMessage` takes `variant="answer"` and `reactions`. `ChatMessageList` takes `contentMaxWidth` and keeps your place when older messages load.
- `Markdown` takes `size`, and bold, italic and links follow the size and colour of their line.
- New components: `EmojiPicker`, `HoverCard` (press and hold, or tap), `Fade` and `InfiniteScroll`.
- `Dialog` rises above the keyboard on iOS by itself, and takes `scrollable={false}` for content that scrolls on its own.
- The agent rules and examples match today's components.

## [3.8.0] - 2026-12-21

Core is dependency-free: it drops `clsx`, `date-fns` and `@floating-ui/react-dom` and positions its panels itself. Canvas gets nodes and edges, `Nav` gets flyout groups, fx `GradientFx` gets beams and an aurora preset, every blocks page section gets backdrops, spacing and alignment, apps get `tint` + `emphasis` looks, a glass `TabBar`, `EmptyState` kinds with the app's mascot, app.json `entry`, newsletter blocks, and softer light-mode shadows. Released with fx 3.8.0, foundations 3.8.0, blocks 3.8.0 and native 0.2.0-beta.3.

### Changed

- blocks: `PricingSection` cards are rounder and roomier: the highlighted plan sits on a slow brand glow with a stronger edge and lift, features have check tiles at body size, the period sits on the price's baseline, and the buttons are large.
- Core, blocks and fx no longer install `clsx` or `date-fns`: class names and the charts' dates are written in the packages themselves, so core installs no dependencies at all. `date.format` reads the same date-fns patterns as before, in English, and `parseISO`-style ISO strings read the same way; a test checks both against date-fns in six time zones. An app that imported `clsx` or `date-fns` without listing them now has to add them to its own `package.json`.
- Dropdown, Submenu and `Animation` place their panels with core's own positioning engine (`src/internal/floating.ts`, a port of Floating UI's `computePosition`, `offset`, `flip`, `shift`, `size` and `autoUpdate`, MIT notice kept), so core no longer depends on `@floating-ui/react-dom`. Placements are the same: 17,280 of 17,280 checks against Floating UI match in Chromium (`pnpm check:floating`), and screenshots of selects, submenus and tooltips at the screen's edges are identical on desktop and phone.

### Added
- `Nav` takes `groups="flyout"`: each `NavGroup` is one flat row with a chevron and its rows open in a menu beside it, instead of an accordion under it; `groupsOpenOn` is `"click"` (default) or `"hover"`. A `NavGroup`'s own `display` and `openOn` win. `NavItem` takes `suffix`, any node at the end of the row after the badge.
- fx `GradientFx` takes `beams` (long light sweeps along `angle`, each a sharp edge with a soft tail), `fade` (to the ground colour toward the bottom) and `preset="aurora"` (violet and electric-blue light over deep navy with a red glow at the far edge, beams and a fade; props you pass win). The CSS look draws beams and the fade too.
- blocks: every page section takes `backdrop` (`panel`, `gradient` on a GradientFx in the brand colours, `aurora` on the dark aurora), `spacing` (`s`, `m`, `l`) and `align` (`auto`, `start`, `center`), offered in `sectionSchemas` too. The CTA's banner and split layouts drop their own frame on a backdrop.
- **Nodes and edges on `Canvas`** (`@once-ui-system/core/canvas`): `<CanvasGraph nodes edges onConnect onDisconnect>` draws edges between node ports under the canvas items and handles drag-to-connect (snaps to the nearest open port within 24 px, follows zoom and rotation), and `<CanvasPorts node />` puts a node's ports on its edges as buttons. `canConnect` decides which ports may join (by default an out port to an in port of the same `type`, one edge per in port unless `multiple`), `route` picks `curve`, `step` or `straight`, and `GraphEdge.state` (`idle`, `active`, `error`) shows a running or failed edge. From the keyboard: Enter on a port starts a connection, arrows pick the target, Enter connects, Escape cancels; a focused edge is removed with Delete. Pure helpers (`portPoint`, `edgePath`, `routePath`, `graphBounds`, `edgeId`, `defaultCanConnect`) work without React. The agent bridge for graphs follows.

- **`emphasis`** (`"soft" | "solid"`) in the style config, `StyleScope` and app.json `appearance`, written as `data-emphasis`: how selected and filled controls carry the `tint`. `soft` (the default) is today's faint tile; `solid` fills the SegmentedControl pill, the selected ToggleButton, the nav's current row and the TabBar's current item in the tint's solid colour with on-solid text (ink with no tint, matching primary buttons under `solid: "contrast"`), and bar charts without their own `variant` draw solid bars. Two strings (`tint`, `emphasis`) give an app a soft, coloured or bold look. The floating `TabBar` is now glass (core's glass surface, mostly page colour, opaque when people ask for less transparency).
- `StatTile` takes `tone` (`"danger" | "warning" | "success" | "brand"`): the figure that needs attention gets a line in the tone's colour down its left edge and a coloured value, and the rest stay plain. Under `data-emphasis="solid"` a `danger` tile adds a faint red wash (never a solid fill), so several flags never light up the whole strip. The dashboard bundle and its example now build key figures from `StatTile` inside `StatTiles` instead of hand-built bordered panels.
- `EmptyState` takes `kind` (`empty`, `error`, `notFound`, `offline`, `denied`): an error is announced as an alert, and each kind has a fitting icon. `StateArtProvider` gives every `EmptyState` below it the app's own picture per kind, and `mascotStateArt(look)` draws the app's mascot with a mood for each (happy, sad, confused, asleep, sceptical). blocks: `AppShell` sets it to the app's mascot, seeded by its name as on the splash, so empty lists, error boundaries and the 404 page show it without each page passing a `visual`; `stateArt` takes the app's own or `false`. The harness's states rule now names `EmptyState kind="error"` with Retry, and `error.tsx` / `not-found.tsx` as `EmptyState` at size `l`.
- `once-ui-validate-ai-code` reports `layout.nestedBorders`: a bordered `Card`, `Column`, `Row` or `Grid` inside another bordered box (a card in a panel in a card), once per file, with the fix: one surface split by `Line`, spacing or a heading. Fixed-size tiles and floating layers are left alone.
- **app.json `entry`** (blocks): what `/` is. `appEntryRoute(manifest, { pathname, signedIn })` is the app proxy's one call: someone with a session cookie gets the start page at `/` (a rewrite, so the landing page stays prerendered for everyone else), and a visitor who asks for the landing alias (`/home`) gets an uncached 308 to `/`, so crawlers index one URL. `<AppSplash app entry onComplete ready>` plays on the start page by `entry.splash`: the app's `MascotLoader`, its logo drawing in (`LogoLoader`), a spinner, or nothing, for at least `entry.minSplash` (1,200 ms). Replaces the hand-built `/start` and `/home` in Sigilio, Tavilio and Mochio.
- `TabBar` takes `variant="glass"`: the floating pill in liquid glass, as `LiquidGlass` draws it (lit rim and sheen everywhere, the backdrop bending at the edge in Chromium, a plain surface with reduced transparency). The bend's code loads only for glass bars.
- `TabBarMore` takes `look="launcher"`: on a phone, More opens a full page of big two-column tiles (the place's name top left, its icon bottom left in a solid colour, `hue` per place or a palette in turn) with a search pill above the tab bar that filters them. `searchLabel` names the pill. The sheet stays the default. blocks: app.json `phone.moreLook: "launcher"` turns it on, and a nav item's `hue` picks its tile colour from core's schemes.
- `Markdown` and `StreamingMarkdown` take `size`: `"m"` for an article's body text, `"s"` for a chat message's (body-s in the surrounding text's colour and line height, close spacing, short headings, no heading anchors). Inside a `ChatMessage` they use `"s"` without being told, so an AI reply reads like the messages around it.
- blocks: newsletter blocks. `NewsletterOptIn` is the unticked consent box for a sign-up form, `NewsletterSignup` an email field and Subscribe as a landing card (or `variant="plain"`), with a bot trap field on by default, run by `onSubscribe(email)` or a form `action`, and `NewsletterSetting` the account settings row (a `Setting` with a `Switch`). English labels by default, `newsletterLabelsHu` in Hungarian. Subscribing stays in the app.
- `ThemeProvider` takes `tint` (`"neutral" | "brand" | "accent"`), written to `<html>` as `data-tint`, kept with the other style choices and applied by `ThemeInit` before the first paint. blocks: `StylePanel`'s Color group has a Tint row (`StylePanelTint`, option labels in `labels.options.tint`), and app.json's `appearance.tint` sets an app's tint, which people may change in Settings › Appearance with `userAdjustable` (en and hu labels).

### Fixed

- blocks `useSettingsDialog` takes `searchParams` (Next.js: `useSearchParams()`): a client-side link to `?settings=…` opens the dialog, and closing it no longer reopens it while the router still reports the old query for a render. Apps can drop their own `SettingsUrlSync`.
- blocks `AppShell` on phones: with no `main.header`, the top bar shows the app's logo and name, as the rail does. With `phone.more: false` there is no More tab (before, it opened the rail as a drawer). Core `TabBar`'s floating bar is 92% opaque instead of 72%, so page text scrolling under it no longer reads through.
- Charts keep a series in the theme's own hue readable. `color: "brand"` or `"accent"` now reads `--data-brand` / `--data-accent`: on a dark page a step too dark to see (a navy brand on a navy surface) is lightened to about 3:1 against the surface, and on a light page a step too pale (a yellow brand) is darkened. Brands that already read keep their colour; browsers without relative colours keep the plain step. A `StyleScope` with its own seed draws its own hue.
- Light mode's shadows are softer. Each level keeps a faint hairline edge and puts its depth in a wide, light ambient blur instead of a dark contact shadow, so a `Dialog`, a dropdown or a `HoverCard` no longer sits on a hard grey band. Dark mode keeps its shadows, and a section with its own `data-theme` takes that theme's ladder.
- `Media` `enlarge` draws the enlarged picture in a layer on `<body>`. It used to zoom the picture where it sat, so a scroll pane, an `overflow: hidden` card or a transformed parent clipped it while the backdrop covered the screen (a chat on iPhone). The picture still zooms from its place, keeps its spot in the page, takes focus while open and gives it back on close.
- blocks: `AppShell` lights up the row you opened when a group and its child share a link (Learn and Today on `/school`). The child now wins the tie, and the group still lights up through it.
- `Sidebar` folded to its icon rail: a `Logo` with a mark shows the mark alone (the name stays for screen readers), so the wordmark no longer peeks past the rail's edge; a `NavGroup`'s menu trigger keeps to the rail's column, so its selected pill is the icon's width instead of being cut at the edge; and a `NavSection` heading leaves its space with no divider line, as the labels set sections apart when open.
- `NotificationBell` opens its panel as a panel, not as a listbox. Dropdown wrapped the `NotificationPanel` in `role="listbox"` with no option inside (axe `aria-required-children`, critical) and the bell announced a listbox; the bell now says it opens a dialog and Tab moves through the rows, as before.
- `Dropdown` (and the context menu) keep a `StyleScope`'s look in the panel they portal to the page body: its theme, border, brand and custom scheme, as `Drawer` and `HeaderMenu` already did. A dropdown in a dark, rounded scope on a light, playful page drew a light panel with the page's corners.

## [3.7.1] - 2026-12-17

### Added

- blocks: `phone.topBar` in app.json says what `AppShell` puts at the end of the phone's top bar: `["help", "account"]` adds the person's avatar after Help, last for balance, opening the account menu. Help and the avatar now sit 4px apart like the header's own icons, and the top bar sticks only once the page has scrolled, so iOS Safari's blur under the status bar no longer shows at the top of a page.

### Fixed

- In a `Sortable` list with `handle`, a row's own text is selectable again. Only the grip blocks selection now; without `handle` the whole row still does, since a press and hold picks it up.
- `useTextStream` keeps revealing text after a remount mid-reveal, as React Strict Mode does in development. Text fed with `append()` stayed empty there, because the hook still thought a cancelled frame was coming.

## [3.7.0] - 2026-12-16

Minor. Apps get one labelled Help menu: blocks `HelpMenu` (Send feedback, What's new with an
unread dot, Docs) replaces the separate feedback and changelog icons, `AppShell` keeps Help in the
rail on wide screens and puts it in the phone's top bar, and `phone.moreFoot` trims what the More
sheet repeats. `Table` gets a phone layout (rows as list items), `Slider` gets `origin`, an
`inline` variant and a 24px `xs` row for editor panels, a disabled `ToggleButton` no longer looks
selected, and avatars in a folded rail sit on the icons' centre line. `Slider` also takes `tone`
and ticks on touch at its ends and origin, and `data-tint` (or `StyleScope`'s `tint`) colours every
selected control inside it. Streamed AI answers get `useTextStream` (an even, word-by-word
reveal of fetch, SSE or NDJSON with stop and retry) and `Markdown`/`StreamingMarkdown` in `/mdx`
(no parser to install, no raw HTML, half-written endings drawn safely). In blocks, `MascotPanel` gets whole-row sliders, Medium and Seed rows
and `choices`, and on phones `AppShell`'s surface runs under the tab bar. `blocks` is 3.7.0 too
(needs core 3.7.0); `foundations`, `fx` and the CLI are unchanged.

### Added

- Streaming text for AI answers, with no new dependency. `useTextStream` reads a `fetch` response, server-sent events, NDJSON, a `ReadableStream` or any async iterable and reveals the text at an even pace that speeds up as text piles up, by whole words, with `stop`, `retry`, `append`/`finish` for apps that parse their own stream, and instant text under reduced motion. `@once-ui-system/core/mdx` adds `Markdown`, which renders a Markdown string (headings, lists, quotes, fenced code, GFM tables, links, images, bare URLs) through the MDX elements without raw HTML and with only safe link targets, and `StreamingMarkdown`, which draws a half-written end as it will end up (an open code fence as code, a table once its delimiter row is in, a link's label until the link closes, `**bold` as bold) with a caret after the last character. `parseMarkdown` and `safeHref` are exported for custom renderers.
- Landing pages get one styled call to action. The agent guide for landing pages (`marketing-hero` bundle, `once-ui landing structures`) now asks for a `hover` on the hero's and the closing CTA's primary button, picked for the world (`pixel` for screens and tools, `pulse` for live work, `shine` for premium goods, `glow` for night and neon, `sweep` for bold editorial, `rise` for warm places), and every other button plain. blocks: a landing plan's `style.ctaHover` puts it on the kit's stages and `ClosingCta` (`once-ui landing check` warns when it is missing), and `HeroSection` and `CtaSection` take `primaryHover`.
- blocks: `HelpMenu`, one Help button for an app's header in place of a row of unlabelled icons (a lightbulb for feedback, a megaphone for the changelog). Its menu names each row: Send feedback, What's new, Docs, plus any `Option`s you pass. `unread` puts a dot on the button and on What's new. `onFeedback` and `onChangelog` open the app's own widget. `AppShell` takes `adapters.feedbackUnread` for the same dot on the rail's Help and its What's new row. On phones `AppShell` puts this Help button at the end of the top bar (beside the app's `main.header`, or alone), and the More sheet no longer repeats Help; wider screens keep Help in the rail's foot.
- blocks: `phone.moreFoot` in app.json says what the phone More sheet repeats under its tiles from the rail: `workspace`, `rail` (the `rail.aboveFoot` slot) and `nav.foot` items. Everything by default. An app with its own phone top bar lists only what that bar lacks (`["help", "account"]`), so the sheet stops showing the switcher, AI chat and notifications twice.
- `Slider` takes `tone` (brand, accent, info, success, warning, danger, neutral), as `ToggleButton` does: it tints the `row` variant's pill and handle, or the track's fill.
- `Slider` ticks on touch screens (through `haptic()`) when a drag reaches `min` or `max`, or lands on or crosses `origin`; never on every step, and not for a mouse or the keys. `haptics={false}` turns it off.
- `data-tint="brand" | "accent" | "neutral"` on `<html>` or any container colours selected and filled controls inside it: ToggleButton's selected state (chips, NavItem's current row, SegmentedControl's options and pill) and the `row` Slider. The nearest one wins, so a neutral panel can sit in a brand page. `StyleScope` takes `tint`. A control's own `tone` outranks it, `tone="neutral"` included; ToggleButton and Nav no longer default `tone` to `"neutral"`, so with no tint and no tone they look as before. Switch, Checkbox and the default Slider track keep their colours.
- `Slider` for editor panels. `origin` sets where the fill starts, so a bipolar control (Exposure -5…5, Temperature) fills from 0 either way, with a tick on the track (default and `row` variants). `variant="inline"` puts label, track and value on one line, so the thumb never covers the label; `--slider-label-width` and `--slider-value-width` line up a stack's tracks. With `size="xs"` the track's row is 24px high with a mouse (40px on touch) instead of 40px.
- `Table` has a phone layout. Below the `s` breakpoint each row is a list item instead of a table clipped at the right edge: the title and a trailing cell (a status) on the first line with the row's actions, a subtitle line, and short meta cells joined with " · ". A column's new `phone` role (`"title" | "subtitle" | "meta" | "trailing" | "hide"`) places it; unset, the first column is the title, a column named like a status (or else the last of three or more) is trailing and the rest are meta, so nothing drops out unseen. Selection, row clicks, actions and editing keep working; sorting moves to a "Sort by" select (new `TableLabels` `sortBy`, `sortNone`, `ascending`, `descending`, in every locale pack). CSS, so the server render is right. `phoneLayout="scroll"` keeps the old sideways-scrolling table.

### Changed

- blocks: `MascotPanel`'s five amounts (Roundness, Width, eye Size, Spacing, Height) are whole-row sliders with the name in the track and the value as a percentage; Height, a range around zero, fills from zero. The eye picker's row is called Shape (it sat under the Eyes heading as "Eyes" again). A Medium row picks vector, fur, plush, clay, pixel, low poly or toon (Surface hides for fur, low poly and toon, which paint their own body). A Seed row grows the look from a typed word, as `<Mascot seed>` does, keeping accessories, medium and how it works. `choices={{ accessories, mediums }}` offers only a product's own set. Inline row labels in StylePanel and MascotPanel keep to one line ("Eye color"); the control beside them gives way.
- In a `Sidebar` folded to its icon rail, the `WorkspaceSwitcher` trigger is a nav-row-wide square, and `AppShell`'s account avatar sits in an icon-wide box, so both avatars line up on the rail's centre line with the nav icons (they sat 5px and 2px to the right).
- A More sheet tile breaks its label between words ("Rental / calendar") instead of hyphenating a word that fits on its own line ("calen-dar"). A word that can't fit still breaks.
- A disabled `ToggleButton` (and so a disabled `NavItem` or filter toggle) has no grey fill any more, only dim text and a not-allowed cursor. The fill looked like the selected state, which is also grey, so a disabled option read as chosen. Selected keeps its grey fill; a selected option that is also disabled keeps a faint one.
- blocks: on a phone with a tab bar, `AppShell`'s surface runs on under the bar to the bottom of the page instead of ending in a rounded edge with the bar on a strip of backdrop below it. Content scrolls under the bar; the surface's bottom padding lets the last row clear it.

## [3.6.1] - 2026-12-15

Patch. Fixes found by the apps on 3.6.0: `Avatar` no longer throws with both `src` and `value`
(it crashed blocks' `AppShell` for anyone with a photo), `Drawer` and `Dialog` slide in on iPhone
Safari again, `Checkbox` and `RadioButton` inside a `<label>` are named by it and toggle once, and a
single 100% `PieChart` slice draws. On Chrome for iOS, bottom `Drawer`s clear the toolbar, the
`TabBarMore` sheet no longer scrolls sideways, and `Scroller` rows no longer scroll vertically. In blocks, `AppShell` on phones scrolls the page (one scrollbar),
reaches the workspace switcher and account from More, and keeps its top bar above the page surface;
`TabBarMore` places take a `group`. The app starter builds with `cacheComponents` (Next 16.5's
default), and every `npx` command names the scoped package. `blocks` is 3.6.1 too (needs core
3.6.1); `foundations`, `fx` and the CLI are unchanged.

### Changed

- **AppShell's `main.header` sits above the page surface** (blocks). The app's own top bar (a phone's venue or workspace switcher and account) used to render inside the surface, so on phones it sat on the surface's rounded card. It now renders above it, and the surface keeps its rounded corners under the bar on every width. Desktop, where apps hide that bar, looks the same.
### Added

- `TabBarMore` places take a `group`: the More sheet shows one heading per group, in the order
  each group's first place comes, with ungrouped places first and unheaded.

### Fixed

- Hydration error (React #418) on two-core machines, such as CI runners and low-end phones, on pages with an animated `fx` effect. `useReducedMotion` read the device's cores in its first render, so `shouldAnimate` was true on the server and false in the browser, and anything drawn only while animating (`TiltFx`'s light, new in 3.6.0) appeared on one side only. It now reads the device after mount.
- `MediaLibrary` and `MediaPicker` on phones. The folder tree turns into one scrolling row of folder toggles instead of taking the top third of the screen. Search gets the full row with Upload as an icon button beside it. Tiles go three to a row. The picker's Cancel and Choose share the footer's width, with Choose on the right. Wide screens are unchanged.
- blocks `resolveAppNav` (and so `AppShell`) leaves out a nav group whose children are all hidden by `can`, `feature` or `role`. It used to show as a plain entry opening a page the person couldn't use.
- Phone fixes from Chrome on iOS. `TabBarMore`'s sheet no longer scrolls sideways when a place has a long one-word label: tiles may shrink, and the label breaks. A bottom `Drawer` no longer runs under Chrome's bottom toolbar or the on-screen keyboard: it measures what covers the layout viewport from the visual viewport, and its height limits use `dvh`. A horizontal `Scroller` (and so `SegmentedControl`'s default scroll) no longer scrolls or clips vertically by a pixel or two (`overflow-y: hidden` on the row).
- `Checkbox` and `RadioButton` wrapped in a plain `<label>` (`<label>Accept <Checkbox /></label>`) take the label's text as their accessible name, and a click on the box toggles once. Before, the name went to the hidden native input, so the drawn control had none, and a click on the box toggled twice (the box, then the label clicking its input). An `aria-labelledby` passed without a `label` is now kept too.
- Docs, READMEs, the agent harness and `once-ui-init-agent`'s output name the scoped package in every `npx` command: `npx -p @once-ui-system/core once-ui-init-agent`, `npx -p @once-ui-system/core once-ui-validate-ai-code`, `npx @once-ui-system/cli …`. Run outside a project, the bare `npx once-ui-init-agent` and `npx once-ui-validate-ai-code` fetch unrelated npm packages of those names (security placeholders today), and `npx once-ui` names a package nobody owns yet.
- The app starter (`ai/starters/app`) builds on a fresh create-next-app again. Next 16.5 turns on `cacheComponents`, and the starter's `(app)/layout.tsx` read the sidebar cookie outside a Suspense boundary, which fails the build ("uncached or runtime data during prerendering"). The cookie read now sits in a child component behind `<Suspense>`, so pages prerender as a partial shell and the sidebar still opens at the width and fold the person left it at.
- blocks `AppShell` on phones showed two scrollbars: the main pane scrolled inside a 100dvh frame while the tab bar's spacer made the page scroll too. On phones the page itself scrolls now, so there is one scrollbar, the browser's bars collapse and the tab bar hides on scroll.
- `PieChart` drew nothing for a single slice of 100%: the arc's start and end rounded to one point. A whole turn is now drawn as a full circle, or a full ring with its hole (gap and corner radius don't apply to it).
- `Avatar` no longer throws when given both `src` and `value`: the image wins, and the initials show only without one (the label follows). Blocks' `AppShell` account menu passed both for anyone with a photo, which crashed the dashboard on 3.6.0; it now passes initials only without an avatar.
- `Drawer` and `Dialog` slide in on iPhone Safari again. The entrance waited only a timeout of 0,
  which let Safari draw the open state first; it now waits until the closed state has been painted.
- blocks `AppShell` on phones: the workspace switcher and the account were out of reach. With
  `phone.more`, the More sheet now ends with them and groups its places under the nav's section
  labels; without it, the tab bar gets a button that opens the sidebar.

## [3.6.0] - 2026-12-14

Minor. Liquid glass arrives (`LiquidGlass` and `Button variant="glass"`, with the backdrop bending at
the rim in Chromium), and phones feel more like native apps: `PullToRefresh`, a floating `TabBar`
that hides on scroll, `haptic()`, swipe-to-close `Drawer`s, `Dropdown`s that open as a bottom sheet, press feedback on touch, and a 16px root on phones (was 15px; set
`mobileSize="15"` for the old look). Also new: `useVirtualList` (with `Table virtualize` on it, any row height, page scroll), a notification center (`NotificationBell`, `NotificationPanel`, `NotificationRow`), `MascotLoader`, `CountFx effect="roll"`, `Form
noValidate`, `Logo alt`, a livelier thinking trail on `Mascot`, and in blocks a preview of the app shell and sign-in flow from one
`app.json` (`AppShell`, `AuthFlow`). fx motion is reworked across `LetterFx`, `TiltFx`, `CountdownFx`,
`TypeFx`, `ShineFx`, `FlipFx`, `GlitchFx`, `HoloFx`, `BlobFx` and `RevealFx`. Accessibility fixes for
`Logo`, `SegmentedControl`, `MegaMenu`, `Scroller` and `Dropdown`; `NavSection` gets more room above
its heading and a line in a folded rail. Visual changes: phone root size, `NavSection` spacing,
`DatePicker` disabled days as one shape (see Changed).
`foundations`, `fx` and `blocks` are 3.6.0 too (blocks needs core 3.6); the CLI is 0.5.0
(`once-ui app example | schema | check`).

### Added

- `useVirtualList`: renders only the items in view, for lists of thousands, with no dependency.
  Items may be any height (measured as they render, the view stays still when one above it
  changes), and the list scrolls in its own box, a parent's or the page. `keep` holds items such
  as the focused one, and `scrollToIndex` jumps to an item.
- `Table` `tableRef`: `scrollToRow(id, { align, behavior })` brings a row into view.
- **Notification center.** `NotificationBell` (a header bell with an unread dot, named with the count, that opens its panel beside it and as a swipe-down bottom sheet on a phone), `NotificationPanel` (grouped under Today, Yesterday, This week and Earlier, with a title, unread count, Mark all as read, View all, and loading, empty and error states) and `NotificationRow` (tinted icon, title, one line of detail, time, unread dot, open as a button or link, archive or restore, in-place actions). They draw what they are given: wording, icons and links stay the app's, and every label can be replaced. Lifted from Aveiro's and Tavilio's centers. Proof page: `apps/dev` `/notification-center-proof`.

- **`Dropdown` opens as a bottom sheet on phones.** On a touch screen at or below `s`, a dropdown (a header's account menu, notifications, feedback) opens as Drawer's bottom sheet: a step in from the edges, behind a dim backdrop, with a grab bar, swiped down or the backdrop tapped to close. Nested submenus, `alignSelected` panels and field controls (`Select`, `Combobox`, `DateInput`, `ColorInput`, the DatePicker's month and year) stay anchored; `sheet={false}` keeps any other one anchored.

- **Press feedback on touch screens.** `Button`, `IconButton`, `ToggleButton` (and so `SegmentedControl`), clickable `Tag`s and toggles shrink to 0.97 while a finger is down and spring back on release; `TabBar` items do the same (were 0.94). A clickable `Card` tints while pressed instead, since a large tile looks wobbly when it scales. Coarse pointers only, off under reduced motion. Components use the `touch.press` mixin (the `scale` property, so it composes with their own transforms).
- `TabBar` takes `collapseOnScroll`: `shrink` draws a floating bar smaller near the bottom edge while the page scrolls down, as Instagram's does, and scrolling up or a tap brings it back; `hide` slides it away (as `hideOnScroll`, which stays). App shells set it from app.json: `phone.style` (`floating` by default) and `phone.onScroll` (`shrink` by default) (blocks).
- app.json takes the rest of the touch layer (blocks): `phone.pullToRefresh` wraps the page in `PullToRefresh` (AppShell's `onRefresh` adapter reloads it, `router.refresh` in Next.js; without one the page reloads), and `appearance.mobileSize` (`15`–`18`) sets the phone root size, as a default or as Text size on phones in Settings › Appearance. The More sheet and the menu drawer close with a swipe: `Sidebar`'s phone drawer now takes `swipeToClose` from either edge.
- `TabBar collapseOnScroll` follows a page that scrolls in its own box (AppShell's `main`), not only the window; small inner scrollers leave the bar alone.

- `TabBar` slides one tile to the selected item, as `SegmentedControl` does: it only moves (0.32s, iOS-style ease), while the items drop their own tile at once (only the ink eases), as SegmentedControl's options do. The selected item keeps its own tile until the pill is placed, so the first paint is right; reduced motion jumps.

- `LiquidGlass`, a liquid glass surface for floating navbars, toolbars and tab bars over live content, and `Button variant="glass"`. Every browser gets CSS glass (blur, saturation, a lit rim, a specular sheen). In Chromium the backdrop also bends at the rim through an SVG `backdrop-filter`, with a displacement map drawn for the element's own size and radius; it is redrawn only on resize. Safari and Firefox don't paint SVG backdrop filters, so they keep the CSS glass. Reduced transparency and more contrast get a plain surface.
- **`PullToRefresh`**: pull a phone screen down from the top to reload it. The content follows the finger with resistance, an arrow turns with a haptic tick once letting go would refresh, and a spinner holds until `onRefresh` (a promise, or `router.refresh()`) settles. Touch only, and only when everything above the touch is scrolled to the top.

- **`TabBar` feels native on a phone.** `variant="floating"` draws a translucent pill a step in from the edges and the home indicator; `hideOnScroll` slides it away while the page scrolls down. Items sink a little when pressed on touch, and changing place gives a light haptic tick.
- **`haptic(kind)`**: a short vibration for `selection`, `success`, `warning` or `threshold`, through a Capacitor app's Haptics plugin, the Vibration API on Android, or the switch-checkbox tick on iOS Safari (one fixed tick, only inside a tap handler). It does nothing elsewhere, under reduced motion, or with `data-haptics="off"` on `<html>`.
- **`Drawer` swipes closed on touch.** A `bottom` drawer follows the finger when pulled down and closes past a third of its height or on a flick, springing back otherwise, with a grab bar on top (`handle`). Scrolling content keeps the drag until it is back at the top, and text fields, sliders and `data-no-swipe` keep theirs. `swipeToClose` turns it on for the other sides (or off), with the same name as native's Drawer. Apps that wrote their own drag-to-dismiss sheet for a phone "More" menu can drop it.

- **`MascotLoader`** (ai). An app's splash while something loads, such as the dashboard after sign-in: the product's mascot (a canonical seed such as `stack` or `aveiro` draws that product's own character) hops twice and then jumps and spins on a 3.6 s loop (gravity on every jump; the face turns round the head and hides on the back, with speed arcs in the mascot's colour; what it wears lifts off and lands late; the eyes shut on each landing); past `waitAfter` (4 s) it settles, thinks and shows `status`; when `done` turns on it jumps once, happy, and `onComplete` fires as it lands. A `status` region named "Loading"; with reduced motion it stands still and `onComplete` fires at once.
- **`CountFx effect="roll"`** (fx). A wheel per digit: on a change each wheel turns in the direction of the count to its new digit, the wheels land one after another from the left with a slight weighted settle, a wheel the count passes many times spins at most two extra laps instead of flickering, and a fast wheel is blurred along its motion (`motionBlur`, 0 to turn off). A column only one end has widens in as it rolls instead of showing a leading zero. Frames are written straight to the wheels, without a React render per frame; under reduced motion the number changes at once. New with it: `easing="out-quart"` (roll's default) and `from`, which starts the number there and counts to `value` once it scrolls into view.
- `ThemeSwitcher` takes `tone` (default `"neutral"`), so a quiet spot such as a footer can show the active theme in the brand colour.
- `Form` takes `noValidate` (with `as="form"`), so `useForm` shows its own errors instead of the browser's `required` and `type="email"` bubbles getting in first.
- **App shell from one `app.json`** (blocks, CLI). `@once-ui-system/blocks/app` holds the manifest's types, its JSON Schema (`https://once-ui.com/schema/app.v1.json`), `checkAppManifest` and the resolvers (nav with `can` / `feature` / `role` gates, auth redirect, appearance), with a worked example (`appExampleManifest`, the Aveiro 2.0 layout as "Fjell"). `<AppShell manifest adapters slots>` draws the global shell from it: rail with workspace switcher, sectioned nav and foot (help, feedback, changelog, docs, search, notifications, settings, account), phone tab bar with More, ⌘K command bar, and SettingsDialog. `appearance` declares each app's theme, density, text size and corners with a default and `userAdjustable`; `AppAppearance` is the Settings › Appearance section for the adjustable ones. CLI: `once-ui app example | schema | check`. Preview only; no app uses it yet.
- **Sign-in flow from `app.json`** (blocks). `AuthFlow` draws an app's whole sign-in from the `auth` section of its app.json (`methods`, `providers`, `signUp`, `legal`, `layout`, `twoFactor`, `after`): sign in by password, emailed link or code, social providers, sign-up with consent, forgot and reset password, email confirmation with a resend countdown, and the two-step code with backup codes. It works through an `AuthAdapter`; `supabaseAuthAdapter` and `betterAuthAdapter` are typed by the clients' shape, so blocks depends on neither, and `createDemoAuthAdapter` runs it in memory. Provider errors map to one set of codes with English and Hungarian words (`authLabelsHu`), and `next` never leaves the site. Its proportions follow Aveiro's and Tavilio's sign-in: a 24rem column, email and password fused into one block with floating labels, a display heading, and in `split` the form beside an inset panel. Google, GitHub, Apple, Microsoft and X buttons carry their own marks unless the app registered icons for them. `mascot` adds a mascot that follows the email and shuts its eyes while the password is typed (core's `Mascot`, or the app's own from the pose it is given). Also from `@once-ui-system/blocks/auth`. Preview only; no app uses it yet. Every sign-up CTA outside the flow links `authHref(spec, "sign-up")` (`/auth?view=sign-up`); `?signup` and `?view=signup` open sign-up too. With `signUp: false`, `access` (`{ href, label }`, a request form or waitlist) is linked from sign-in, a sign-up link that lands there says sign-up is by invitation, and without `access` the flow tells people to ask for an invitation; `once-ui app check` warns when a closed sign-up has no `access`.
- `Logo` takes `alt`, the name it is read out by when it shows no `text` (the brand's name rather than "Trademark"); `alt=""` makes it decoration beside something that already names it.

### Changed

- **`Mascot`'s thinking trail moves more like a thought.** While `state="thinking"`, the three beads bud from the head one after another, swell into place with a small spring, float, then drift up and dissolve, smallest first, while the trail sways slightly. Before, all three only pulsed in place. With reduced motion the trail stands still, with all three beads showing. Next to a thinking mascot, use `WorkingIndicator loader={false}` so no spinner appears beside it.
- `Table` `virtualize` runs on `useVirtualList`: rows may be any height (`rowHeight` is now only
  the first guess), `maxHeight` is no longer needed (without it the rows follow the page's
  scroll), and the row holding focus or an open edit stays rendered when it scrolls away. A
  table that renders over 1,000 rows at once, without `virtualize` or `paginated`, warns in
  development.
- **Phones are no longer drawn smaller than desktop.** The root font size at 768px and below (`--font-scaling-mobile`, `mobileSize`) defaults to 16px instead of 15px, so text, controls and spacing on a phone are the size they are on a laptop, closer to a native app's (iOS body text is 17pt). An app that wants the old look sets `mobileSize="15"`. Native follows the same token: its phone `rem` is 16.
- `--touch-target` is `max(2.75rem, 44px)`: it still grows with a larger root, and no longer drops under 44px when the root is set smaller (at the old 15px phone root it was 41px). Native's `touchSlop` reads the same floor.

- **`LetterFx` and `TiltFx` reworked** (fx). `LetterFx` settles its letters left to right, each coming out of a short blur, while the letters still to come keep cycling; every letter holds its real width and only takes stand-ins about as wide as itself, so the line no longer jitters while it scrambles. `TiltFx` follows the pointer on a spring (it used to jump to each position through a CSS transition) and settles back flat with a small overshoot when the pointer leaves, and a soft highlight follows the pointer across the face (`light={false}` turns it off). Under reduced motion neither moves.
- **fx motion polish.** `CountdownFx` turns its digits with roll by default (a wheel per unit, turning down as time runs out, easing in and out over 800ms), and `CountFx effect="smooth"` is now another name for roll, which fixes its leading zero and ghost digits. `CountFx` takes `direction` to force which way roll's wheels turn. `TypeFx` types with a human cadence (it pauses after punctuation and between words), each new letter blurs in, and the caret pulses. `ShineFx` sweeps at an even pace in the first half of its cycle and rests in the second, so the glint reads as a glint; `duration` (one sweep) defaults to 2000ms. The band now rests off the text instead of parked on the first word. `FlipFx` turns in real perspective (the card used to fold flat) and lifts toward the viewer mid-turn; under reduced motion it turns over at once. `GlitchFx` glitches in two short bursts per cycle instead of shaking all the time, and its paused state now applies. `HoloFx` follows the pointer with eased light, and its shine layer shows (a misnamed variable hid it). `BlobFx` drifts in two dimensions and breathes.
- `RevealFx` eases with expo-out instead of `ease-in-out`, so content arrives at once and settles instead of starting slow. Under reduced motion `RevealFx` and `GlitchFx` now hold still (no blur wipe or shake); before they ignored the setting.
- **Family footer's "More from Dopler" folds away** (blocks). `FamilyFooter`'s family row is an Accordion, closed by default; open, the siblings sit in one row (two a row on tablets, one on phones). Every product in `familyProducts` carries its flat mascot as its mark, and Frametic is held back (`live: false`) with Sigilio until it is public. A new `layout="card"` draws the family row first, then one bordered card (brand, a short rule before `extra`, the co-brand line and the link columns, with ©, legal, language, a collapsed theme switch and social on its bottom line), as Tavilio's footer; `"bands"` stays the default.
- `DatePicker` draws disabled days as one shape: days that touch, side by side or week over week, and the previous or next month's days shown in the grid fill as a single blob, rounded only on its outer corners, with a curved inside corner where it steps. Before, each run stopped at the month's edge and at each week as its own pill.
- `NavSection` headings sit further from the section above (16px, was 8px) and 4px off their own rows, so sections read as groups at a glance.
- `Logo` is named once, on its link or wrapper; the images inside have an empty `alt`, so a screen reader no longer reads "Trademark" for each theme's copy.
- `SegmentedControl` dims unselected segments with the `neutral-on-background-medium` text colour instead of 60% opacity, which fell under 4.5:1 contrast on light brand pages.
- `MegaMenu` renders a `nav` landmark (bar, accordion and drill alike); pass `as` to change it where the menu already sits in a `nav`.
- `Scroller` markers have a 24px hit area around the 8px dot (WCAG 2.5.8), with 16px between them.

### Fixed

- `Banner` and `FamilyFooter` (blocks) drop a `javascript:`, `data:` or other unsafe href from their plain links, as core's links already do.
- `SegmentedControl` (and `CodeBlock`'s file tabs): the option under the pointer no longer draws its own hover fill while the selected background slides to it, so a click shows one moving pill instead of a slide and a fade at once.

- `DatePicker range`: the picked range is tinted in the brand colour (its days' numbers too), so it no longer reads like the grey band of days that can't be picked. Its rows meet with no line between them.
- `StylePanelSite` tiles (blocks): the sample button scales down on a narrow tile (four to a row on a phone, with a long label), and sits half of cartoon's offset shadow up and left, so the button and its shadow stay inside the tile.
- `Sidebar` folded to a rail sizes itself from the Navs in `SidebarContent` only. A Nav in the header that holds just the mark kept the theme's density and widened a compact rail to 64px, which pushed its icons off centre.
- `NavSection` in a rail folded to icons shows a short line under the icon column where its heading was, so the space it keeps (rows don't jump when the rail opens) reads as a break between groups, not a missing row.
- `consentReturnHost` and `consentClientAvatar` (blocks) can be called in a server consent page. They lived in the `"use client"` OAuthConsent module, so on the server they were client references and calling one threw (React #441). They now sit in their own module, exported from the same place.
- `Dropdown` with a trigger that is the app's own native button (`<button>`, or `Row`/`Flex` `as="button"`) no longer wraps it in a second `role="button"` (axe `nested-interactive`, and two tab stops for one control). The button gets `aria-haspopup` and `aria-expanded` unless it sets them, as a `Button` trigger does.

## [3.5.0] - 2026-12-09

Minor. Forms get state (`useForm`), `FileTree` gets checkboxes and lazy folders, `DatePicker`
gets blocked dates and range presets, and about 40 components read right to left and take
locale packs (Hungarian, German, French, Spanish, Arabic) through `LabelsProvider`. Personal
settings move into a dialog (`SettingsDialog` in blocks), apps get billing blocks that never
load Stripe.js and a standard OAuth consent screen, and every app's sidebar can match one
compact spec: tighter Nav rows, small strong `NavSection` headings and a 32px
`WorkspaceSwitcher`. Also new: `SkipLink`, `MapModel` (3D models on a `Map`), paste to
upload in the media pickers and `SplitView defaultPanel`; a `Map` whose GPU fails now shows
its fallback. Two visual changes: normal Nav rows sit 8px tighter, and controls in pill
`Setting` rows are fully round (see Changed).
`foundations`, `fx` and `blocks` are 3.5.0 too (blocks needs core 3.5); the CLI is 0.4.0
(`once-ui create --payments`).

### Added

- **`OAuthConsent`** (`@once-ui-system/blocks`): the MCP / OAuth consent
  screen every app can share. The two logos joined by a link mark
  (`ConsentLogos`), who is asking, what it will be able to do, and the places
  it may act in as checkbox cards with each one's logo or icon and name
  (`ConsentChoiceList`, `choices`): pick several so one connection reaches
  several venues or workspaces, with Select all; `multiple: false` makes it a
  pick-one list. Approve stays off until one is picked. `OAuthConsentNotice`
  covers loading, expired and nothing-to-approve; `consentClientAvatar` and
  `consentReturnHost` are the helpers the apps already used. It draws only:
  each app keeps its own OAuth server.

- **`MapModel`** (`@once-ui-system/core/scene`): a glTF model, or a three.js
  object built in code, standing on a `Map`. It draws into the map's own WebGL
  canvas through one shared MapLibre custom layer, so it sits at a position, is
  sized in metres, turns to a `heading` and tilts with the camera among the 3D
  buildings; `minPixelSize` keeps it visible zoomed out. It lives in `/scene`
  because it needs `three`, so `/map` still loads only `maplibre-gl`.
- **`useForm`**: a form's values, validation, and touched and dirty state, wired
  to the components that show them. `form.field(path)` goes on a `Field` (its
  error appears once the field is left or a submit was tried), `form.control(path)`
  on any value control (`value` + `onValueChange`), `form.checkbox(path)` on a
  `Checkbox` or `Switch`, `form.handleSubmit` on `<Form as="form" onSubmit>` (the
  form stays pending while `onSubmit` runs), and `form.summary` on a
  `FormErrorSummary`, keyed by control id. Validation takes any Standard Schema
  (Zod, Valibot, ArkType; core imports none) and/or a `validate` function, which
  may be async. `form.array(path)` gives rows with stable keys, and errors move
  with their rows. The docs add a React Hook Form recipe.
- **FileTree checkboxes and lazy folders**: `checkable` draws a checkbox on every
  row. Checking a folder checks everything in it, and a partly checked folder
  shows a dash (`aria-checked="mixed"`). Space checks, Enter still selects.
  `checkedIds` / `defaultCheckedIds` / `onCheckedIdsChange` hold the set, folders
  included once everything in them is checked. A folder with `lazy: true` gets
  its children from `loadChildren(folder)` the first time it opens, with a
  loading row while it waits and a Retry when it fails; a checked folder's
  children arrive checked. `labels` sets the tree's own words.

- **Blocked dates, range presets and range length on `DatePicker` and `DateInput`.**
  `isDateDisabled(date)` blocks days beside `minDate`/`maxDate`: they draw disabled,
  the arrow keys pass over them, and a range can't reach across one. With `range`,
  `presets` puts quick picks beside the calendar (`{ label, range() }`, or `true` for
  Today, Last 7 days, Last 30 days, This month and Last month from `dateRangePresets()`,
  named through `labels.presetRanges`), and `minRange`/`maxRange` (days, both ends
  counted) disable the ends that would make a range too short or too long.
- **`LabelsProvider` and locale packs.** Every component that writes words of its
  own (button names, screen-reader announcements, a few visible labels) now reads
  them from the closest `LabelsProvider` when its own `labels` prop leaves them
  out: own prop, then provider, then English, merged key by key. Packs for
  Hungarian, German, French, Spanish and Arabic are separate entry points
  (`@once-ui-system/core/locales/hu`, `/de`, `/fr`, `/es`, `/ar`), each a plain
  object keyed by component (`pagination`, `table`, `datePicker`, `select`…), so
  an app ships only the language it imports. 29 keys cover Select, Table,
  Pagination, DatePicker, ColorPicker, Kbar, MediaLibrary, Sidebar and the rest.
  Docs: RTL and locales.
- **Right-to-left layouts.** Under `dir="rtl"` on `<html>` or any ancestor,
  previous and next chevrons mirror (Pagination, Breadcrumbs, Carousel,
  Scroller, PhotoViewer, Calendar, DatePicker, MegaMenu, `Arrow`), and Left and
  Right swap in SegmentedControl, OTPInput, the DatePicker and Calendar day grids,
  ArrowNavigation lists and grids, EmojiPicker, Reactions, WorkspacePanel's tabs,
  Sortable rows, PhotoViewer, SplitView's divider and the Sidebar's resize handle,
  as they already did in Tabs, RadioGroup and RangeSlider. One internal helper
  reads the direction for all of them.
- **`WorkspaceSwitcher` `size`.** `"s"` draws the default trigger 32px tall with
  an `xs` avatar, to sit with a compact `Nav`'s rows; `"m"` (40px) stays the default.

- **Billing blocks** (`@once-ui-system/blocks`): `PlanPicker`, `BillingOverview`,
  `AddonList`, `CreditsCard`, `InvoiceList`, `CheckoutDialog` and `UpgradeNotice`
  under one `BillingProvider`, plus `PayoutAccountCard`, `BalanceCard` and
  `PayoutList` for a seller's connected account. They read and write through a
  `BillingAdapter` (or `PayoutsAdapter`) and never load Stripe.js: a purchase
  opens Stripe's embedded Checkout inside `CheckoutDialog` through the
  provider's `renderCheckout`, a change on an existing subscription shows its
  prorated cost first, and a downgrade or cancel lands at the end of the
  period. Labels in English and Hungarian (`billingLabelsHu`), money in minor
  units with zero-decimal currencies kept whole, and in-memory demo adapters
  for docs and mock mode. Docs: Billing blocks.
- **Paste to upload in `MediaLibrary`, `MediaPicker` and `MediaUpload`.** Paste a
  screenshot or a copied image and it uploads. The library and picker take a paste
  anywhere in their dialog (or with nothing focused); `MediaUpload` takes one while
  focused or hovered. Each paste shows a tile with its own preview, a spinner and the
  progress until it is in. A clipboard `image.png` becomes `pasted-<date>-<time>.png`.
  Turn it off with `pasteToUpload={false}`.
- **`SkipLink`**: the first Tab stop on a page, a link that jumps past the header to
  the main content (`href="#main"`, "Skip to content" by default). Hidden until focused,
  then a solid button over the top-left corner. Replaces the hand-rolled
  `<VisuallyHidden as="a" focusable>` every app carried.
- **`SettingsDialog` (blocks).** Personal settings in a dialog instead of a page: a
  searchable list of sections (label, value and `keywords`, accents ignored; Enter opens
  the first match), `group`s split by a line, `links` at the foot that leave the dialog,
  and full screen on a phone with the list first and a back button. `useSettingsDialog()`
  keeps it in the URL, so `?settings=billing` opens Billing from a link or an agent.
  New `dialog` labels group (English and Hungarian).
- **`SecuritySettings`:** the two-step On/Off tag sits beside its label, so the row's right
  side holds only the action; the current session reads "This device" in plain gray text
  instead of a tag that looked like a button.
- **`SplitView defaultPanel`.** The tab a collapsed split opens on (`"left"` by default). An
  editor passes `"right"`, so a phone opens on the canvas instead of the layer list.

### Changed

- **Pill `Setting` rows round their controls.** A `Button`, `IconButton`, `ToggleButton` or
  `Input` inside `Setting variant="pill"` takes a fully round radius, so it follows the
  row's shape; a `Dropdown` panel opened from the row keeps its normal radius.

- **Nav rows sit tighter.** A normal or spacious `Nav`'s rows narrow the button's
  side padding from 16px to 8px, so the icon sits 16px into the row instead of
  24px. `NavGroup`'s header inset and rail, `NavSection`'s heading and the
  collapsed icon column follow, and a `Sidebar` rail around a normal Nav is
  64px wide (was 80). Compact Navs are unchanged.
- **`NavSection` headings are small and strong.** The heading is `label-strong-xs`
  in `neutral-medium` at every density, lined up with the rows' icons, so labelled
  groups replace divider lines. The Sidebar docs example now groups its rows
  with NavSections instead of `Line`s.

- **Aveiro's canonical mascot** is its current chubby chat bubble (no window bar or
  dots), the same body, eye size and colour the Aveiro app draws.
- **`ColorButton` opens Once UI's `ColorPicker`.** A click opens the picker in a dropdown
  under the button, the same on every browser, as `ColorInput` has since 3.2. A pick
  previews through `onValueChange` and commits once through `onValueCommit` when the
  dropdown closes. New props `swatches` and `pickerLabels`; `picker="native"` keeps the
  browser's picker.
- **`StylePanel`'s custom colour** opens the same picker, through `ColorButton`.
- **`MediaLibrary`'s folder tree is one size smaller** (`FileTree size="s"`, 28px rows in
  small text), and its empty state sits in the middle of the grid area. New prop
  `emptyVisual` draws your mascot or illustration there in place of the image icon.

### Added

- **`FileTree` `size`**: `"m"` (default, 32px rows) or `"s"` (28px rows in small text).
- **`FileTree` folders open with motion**: the rows grow in from no height and fade in
  (off under reduced motion). Closing stays immediate.

### Fixed

- **`Map` stops at the first GPU failure.** When the browser can't compile MapLibre's
  shaders, the map removes itself and shows its "map unavailable" fallback, instead of
  throwing from the render loop many times a second. Tile and sprite misses are still
  ignored.
- **RTL: styles that were left and right are start and end.** Chat bubbles' joined
  corners, ConversationItem, Alarm rows' state edge, Table alignment and its sticky
  actions column, Switch's thumb, Slider's fill and thumbs, the floating Input
  label, Tag's remove button, AvatarGroup's overlap, Nav's expanding rail, Tooltip,
  ThemeSwitcher, WorkspaceSwitcher, SkipLink, TabBar's badge, Map's controls,
  PhotoViewer's close button, Fieldset's legend, RichTextEditor's lists and quotes
  and the Sidebar's resize handle now mirror under `dir="rtl"`.
- **RTL: Scroller scrolls the right way.** Its buttons showed and scrolled from the
  wrong end, as `scrollLeft` counts down from 0 in right-to-left text.
- **RTL: Sidebar resizes from its inner edge.** Dragging and the arrow keys widened
  it the wrong way, and on a phone its drawer now comes in from the right.
- **`WorkspacePanel` header:** the Preview / Edit switch was 16px wide (`width={16}` is a token, not 16rem) and the title row could shrink to nothing, so a status tag ran into the switch. The switch is 13rem and the title row keeps 12rem, so a narrow panel wraps the switch onto its own line.
- **`Mascot working="cube"` starts from your mascot.** With a `seed` or any look props, the
  blob the cube rests as, firms from and softens back into is that character: its colour,
  eyes, mouth, brows and cheeks, with what it leaves open taken from the flat mascot's
  defaults (no mouth, no brows, tile eyes). Before, anything unset fell back to the 3D
  default, so every mascot morphed from the same smiling face with brows. A drawn
  `bodyPath` lends the blob its proportions. A bare `working="cube"` is unchanged.
- **Nav: hover inside an open group shows in light.** Since the open group's faint tint
  (#642), a hovered row in it was nearly the tint's own grey. It now steps halfway to the
  next shade. Dark is unchanged.
- **NavGroup: room between a header's badge and its chevron.** The header's badge or
  indicator sat right against the chevron; they now have an 8px gap.
- **`StylePanelScaling named` shows 90 and 110 when they are set** (blocks). A site on a
  scaling outside Small, Normal and Large showed nothing chosen; that step now joins the
  row in order (Smallest or Largest), checked.
- **Scrubber's ruler labels fewer ticks when it is narrow.** About one label per 64px, so
  a phone's timeline reads 0:00, 0:10, 0:20 instead of running "0:000:05" together.
- **Editor bundle: the Pro look.** The gold example and quality bar now ask for a ruler and
  named tracks, a canvas framed at 16:9 with a timecode, a designed empty inspector, the
  project's format in the header, a phone that opens on the canvas with the inspector in a
  Drawer, and a panes row that never pushes the timeline off screen. On 3.4.0 the blind
  judge picked shadcn's video editor 6-0 on exactly these.

## [3.4.0] - 2026-12-05

Minor. Agents build the screens they used to lose on looks: the Pro editor and listing
layouts hold together at 1440 and 390, a record's name in a table no longer reads as a
column of blue links, and the list, app shell, onboarding and pricing bundles ask for the
look that won blind comparisons. New: `Icon box`, the cartoon solid style, ParticleFx that
gathers into a mark, and phase 2 of the landing kit. Everything is additive.
`foundations`, `fx` and `blocks` are 3.4.0 too (blocks needs core and fx 3.4); the CLI is
0.3.0.

### Added

- **Cartoon solid style.** `data-solid-style="cartoon"` (StylePanel: Cartoon) draws solid
  controls with a hard ink outline and an offset shadow, and a primary Button pushes onto its
  shadow while pressed. The ink is mixed on the control, so it follows nested themes.
- **`ParticleFx` draws on a canvas and can gather into a mark** (fx). `shape` (`"star"`,
  `"ring"`, `"diamond"` or your own points in a -1…1 box) gathers the `gather` share of the
  field around `focus`; `sparks`, `sparkColor`, `glow`, `orbits` and `entrance` finish the
  scene. Particles twinkle by default (`twinkle={false}`). It renders one canvas instead of a
  div per particle; existing props keep their meaning. `CountFx` wheels keep their
  thousands separator.
- **Landing kit phase 2** (blocks, CLI). A plan takes a preset of three words (world,
  purpose, rendering) and five motion slots (Stage, Proof, Show, Moment, Accents); the kit
  draws core's GradientFx and ParticleFx and takes Pro effects through `renderEffect`. Two
  new structures, Cinema and Tour. `once-ui landing plan --preset world,purpose,rendering` drafts
  `landing.plan.json`; `once-ui landing presets` lists the axes.
- **`Icon box`: the icon in a box.** `box` draws it in a square: `tint` (`box` alone),
  `outline`, `solid` or `gradient`, in a `tone` (Tag's), `shape="circle"` to round it.
  `size` sets the box at 24, 32, 40, 48 and 64 px with the glyph sized to fit;
  `background` and `border` take any colour, `"brand/12"` too, over the tone's. It replaces
  the `Row` with padding, radius and a background around an `Icon` that our apps built
  395 times; the agent harness says so.
- `ChatMessage` `actionsPlacement="below"`: actions sit in a row under the message instead of beside it, as AI assistants place copy and regenerate, so a long answer keeps the full width on a phone. `"side"` stays the default.
- `ChatMessageList` jump to latest: while the reader is scrolled up, a round arrow button floats over the bottom of the list and scrolls back to the newest message, with a dot when something new arrived meanwhile. On with `stickToBottom`; `jumpToLatest={false}` turns it off, `jumpLabel` words it.

### Fixed

- **`Option`s in any list sit 2px apart,** so a hovered or selected row no longer touches its
  neighbour in Select, Combobox and menus.
- **A link in a `Table` cell reads as the row's text.** A record's name made a `SmartLink`
  took the brand link colour, so a list of users read as a column of blue links. Links in
  cells are now neutral and underline on hover; a `Button` in a cell keeps its own look.
- **Agent guidance for the screens agents lost on looks.** The quality bars of the
  list-page, app-shell, auth and pricing bundles now ask for neutral name cells, a status
  column kept on phones, a wrapping toolbar, a two-column record page, a full home view,
  narrow settings forms with Save under them, quiet nav groups, a numbered step indicator
  with a sectioned review and a welcome checklist, and a left-aligned pricing hero with one
  focal point per section.
- **A scrolling `Column` keeps its children at their own height.** Every Once UI box is a
  flex item, and one that hides its overflow (a card that clips its photo to the radius,
  `Media`) may shrink to nothing: a list of such cards in a `Column overflowY="auto"`
  squashed into the pane's height, text cut off, instead of scrolling. Foundations'
  utilities now hold the children of a scrolling column (`overflowY` or `overflow` `auto`
  or `scroll`) at `flex-shrink: 0`, at no specificity, so a child that opts in to
  shrinking (`fillHeight`, `fill`, `minHeight={0}`, a `flex` value) still does. Rows are
  unchanged. Found by the December 2026 benchmark, where a listings page rendered its
  results as empty strips.

### Changed

- **Agent harness: sizes in rem are strings.** The 2.x habit of `height={11}` for 11rem
  sized a listing photo 11 px and an editor's inspector 20 px in two benchmark runs. The
  rules table every bundle carries now leads with `width="20rem"` against `width={20}`,
  and the block `npx once-ui-init-agent` writes into an app's AGENTS.md and CLAUDE.md says
  a bare number is px. (`validate-ai-code` already reported it as `size.rem`.)
- **Agent harness: the editor shell has an inspector.** The `editor` bundle taught a
  two-pane `SplitView` only, so agents building a video editor put the inspector in a tab
  beside the media bin on desktop. The layout shell and gold example now add a third,
  fixed pane beside the SplitView (`width="18rem"`, the SplitView `flex={1}`, hidden
  below `m` for a `Drawer`), and its quality bar says never a tab on desktop.

## [3.3.1] - 2026-12-03

Patch, the same day as 3.3.0: the runtime catalog made `maplibre-gl` required. Apps that
use the catalog's map call `registerCatalogMap()` from the new
`@once-ui-system/core/catalog/map` entry (see Fixed). Three UI fixes that were ready ride
along. Only core is released; foundations, blocks and fx stay where they are.

### Fixed

- Runtime catalog: importing `@once-ui-system/core/catalog/react`, `/json-render` or `/a2ui` made `maplibre-gl` required. The map views were lazy-loaded, but a bundler resolves lazy imports at build time, so `next build` failed with "Can't resolve 'maplibre-gl'" in apps that never place a map. The map views now live in `@once-ui-system/core/catalog/map`: an app that wants maps in agent surfaces installs maplibre-gl and calls `registerCatalogMap()` from it once, on the client. Without it, a `Map` an agent sends shows a notice saying so. A test keeps every other catalog entry from reaching maplibre-gl.
- **`TabBar` tabs no longer turn brand-coloured.** A tab with an `href` is a link, and the
  global link colour outranked the bar's own, so every tab but the current one showed in
  brand ink (brand-strong on hover). Tabs keep the neutral ink, the current one strong.
- **Drags follow the pointer.** `CompareImage`'s image sides trailed the handle by 0.3 s,
  because `Media` eased `all` properties, `clip-path` included; Media now eases only
  `transform` and `border-radius`, so enlarging animates as before. `SplitView`'s divider
  gets the Sidebar's edge.

## [3.3.0] - 2026-12-03

Minor. Agents write Once UI for less: the harness an agent reads before it codes is about
a third smaller, and the errors agents made most on a first try are now in the rules
and the validator. Everything else is additive. `@once-ui-system/foundations` (the flat solid
scope) and `blocks` (StylePanelSite, the landing kit) are 3.3.0 too, and `blocks` now needs
core 3.3. `fx` stays at 3.2.0: nothing in it changed.

**For agents and tools that read `ai/` (the AI-consumer rule):** the tool files moved to
`ai/tooling/` (`spec.json`, `catalog.json`, `manifest.json`, `tokens.json`, `rules*.md`,
`recipes.md`, `layouts.md`, the JSON slices and bundles). The package's export specifiers
for them still resolve, but code that opens them by file path must look in `ai/tooling/`.
Agents read `AGENTS.md`, one `ai/bundles/<task>.md`, `ai/components/<Name>.md` (new
Markdown slices) and `ai/index.md`. `npx once-ui init-agent` now writes the reading rules
into the app's CLAUDE.md, AGENTS.md and Cursor rule, where agents follow them.

### Added

- Runtime catalog: Once UI as a component catalog for interfaces an agent sends at runtime. `@once-ui-system/core/catalog` holds 50 components with a JSON Schema for each one's props (generated from the spec by `scripts/generate-runtime-catalog.cjs`, data props only, enums from the spec), `sanitizeProps` and `catalogPrompt()`, and runs on the server. `./catalog/json-render` is a json-render catalog and registry (`onceCatalog`, `onceRegistry`, `validateOnceSpec`; `press` events are json-render actions, form fields bind with `$bindState`); `./catalog/a2ui` is an A2UI 1.0 catalog for `@a2ui/react` (`onceA2uiCatalog`, `onceA2uiCatalogDocument()`, and `onceBasicCatalog`, A2UI's basic catalog drawn with Once UI); `./catalog/react` renders a plain nested tree. Every prop an agent sends is checked first: no functions, `style`, `className`, unknown props or unsafe URLs reach a component, and unknown components render nothing. The protocols are optional peer dependencies (`@json-render/core`, `@json-render/react`, `zod` 4; `@a2ui/react`, `@a2ui/web_core`); the main entry is unchanged. Charts, the map and the mascot load the first time a surface places one.
- `MediaLibrary` `openOnClick`: with `selectionMode="multiple"`, a click opens the tile (`onOpen`) and its checkbox selects; once something is selected, a click adds to the selection.
- **`Slider variant="row"`: the whole row is the track.** Label on the left, value on the
  right, a thin handle at the fill's edge that thickens on hover and drag; sizes `xs` to `xl`.
  `formatValue` now words single values too (also as `aria-valuetext`).
- **`Setting variant="pill"`**: rounded, borderless rows with a strong label, so dropdowns
  and switches sit in one stack with row sliders.
- **`Button hover`**: `pixel`, `sweep`, `rise`, `glow`, `shine` and `pulse`, coloured by
  `hoverTone` (accent for primary, else the button's own tone). Only under
  `@media (hover: hover)`, the same on `:focus-visible`, and nothing animates under reduced
  motion.
- **`Icon replay`** plays the icon's motion once more each time the value changes
  (`<Icon name="bell" replay={unreadCount} />`), for `bell`, `refresh`, `eye` and `check`.
  **`Button`/`IconButton` `iconActive`** sets the state their chevron, plus or heart shows,
  so a button that opens something turns its chevron instead of swapping icons. The rules
  gain when icon motion fits and when it doesn't.
- **Mascot trade wardrobe.** 24 new pieces: hats (`cap`, `hardHat`, `chefHat`, `beret`,
  `topHat`, `gradCap`, `headband`), worn (`glasses`, `scarf`, `bowTie`, `apron`, `badge`)
  and held, two hands at most (`box`, `wrench`, `cup`, `pottedPlant`, `laptop`,
  `paintbrush`, `book`, `camera`, `shoppingBag`, `dumbbell`, `scissors`, `key`).
  `accessoryColor` takes one colour per piece, the new `accessoryMark` sets up to three
  letters on pieces with room, and both travel in `MascotDesign`. Seed words such as
  `mover`, `chef` or `barista` dress it. `WARDROBE` and its groups are exported for pickers.
- **Landing kit for agents (blocks).** An agent writes a `landing.plan.json` (the
  product's world, one of three structures: Scene, Editorial or Document, each section's
  layout and label), `checkLandingPlan` refuses plans that make pages alike, and
  `LandingPage` draws it. `HeroSection` takes a `visual`. The data half, with no React, is
  `@once-ui-system/blocks/landing`; the CLI's `once-ui landing` commands come with the next
  CLI release.
- **`StylePanelSite`: the style panel for a site builder (blocks).** Every option on
  screen, each drawn as the thing it changes: a Look section for the host's own templates
  (`look`, `lookAction`), Colour (main colour as swatches that wrap, light or dark), Shape
  and buttons (corners, finish and fill as tiles of real buttons), Fonts as pairings, and
  a folded Fine-tune (text size as Small / Normal / Large, surfaces, second colour, greys,
  `fineTune` rows of the host's own). Ported from Tavilio's design tab. Its parts work on
  their own: `tiles` on `StylePanelRoot`, `StylePanelShape`, `StylePanelEffect` and
  `StylePanelSolid`; `swatches="wrap"` on the Root or a colour row; `StylePanelScaling
  named` (and `steps`); the new `StylePanelFonts` (pairs, value, a "One by one" `more`)
  and `StylePanelSection`. New labels: `tiles.sample`, `fonts.more`, `fonts.sample`,
  `options.scalingNames`, `rows.fonts`, `groups.look`, `shape`, `fonts`, `fineTune`.

### Changed

- **The agent harness is about a third smaller.** `AGENTS.md` is 4.3 KB (was 10.8 KB),
  a component slice is Markdown at about a seventh of its JSON size, and `ai/index.md` (one
  line per component) replaces the catalog for agents. A typical run's reading drops from
  about 32k to 21k tokens, and agents that follow the new reading rules re-read far less. A
  budget test keeps the files from growing back. See the note above for the moved
  files.
- `FileTree`: a folder's disclosure chevron sits at the end of its row, so folder and file icons at one depth line up and no row is indented to make room for it.
- `MediaLibrary`: tiles that show a picture (image, video, poster) no longer print the file name under it; the name stays the tile's accessible name. The search field is as tall as the Upload button (`size="xs"`), and the Folders header shares their centre line.
- Nav: the open group keeps a faint tint in both themes (neutral at 5%) instead of none in
  light mode.

### Fixed

- Agent bridge (`@once-ui-system/core/agent`): `query` matched whole words only, so `"Urug"` found nothing in a country list. It now matches part of a word, ignoring case and accents, and lists the best matches first: an exact name (or a choice's whole value), then a name with a word that starts with the text, then a name that holds it anywhere. Paging (50 at a time) and the redaction of `data-agent-secret` lists are unchanged. The `query` tool's description in `agentTools` says so.
- Agent harness and `once-ui-validate-ai-code`: the type errors agents made most often on a first attempt in the December 2026 benchmark runs. The rules every bundle carries now show the right form for `<Text paddingX>` (a Column around the Text), `<Grid vertical="center">` (Grid has no flex alignment: a `Column vertical="center"` cell) and `<Skeleton height="s">` (`size="s"`; a height is a token or a CSS length), and name `light`, `dark` and `time` for the sun, moon and clock icons. The Grid slice no longer says it takes every Flex prop, and the Text and Heading slices no longer say they take padding. The validator adds `layout.gridAlign`, `layout.gap` (`columnGap`, `rowGap`) and `Skeleton.length`, checks each branch of a conditional icon name and names the built-in icon for common foreign names, says `s={{ hide: true }}` for `<Text hide>`, no longer flags a correct `<Text s={{ hide: true }}>`, no longer offers `center` for a Grid, and accepts `vertical="baseline"`, which FlexProps types (the rules said otherwise).
- `ColorInput`: the picker dropdown is at least 19.5rem wide, so a narrow field no longer
  hides the HEX / RGB / OKLCH tabs.
- `MediaLibrary`: the header wraps on its own width, so in a narrow container the search
  field drops below the title instead of shrinking to a sliver.
- **A flat, plastic or glow scope inside another solid style is that style alone.**
  `data-solid-style="flat"` restates the solid defaults, and plastic and glow reset each
  other's tokens, so a flat button inside a glowing page no longer glows (StylePanel's
  tiles rely on it).

## [3.2.0] - 2026-11-30

Minor, released two days early. Everything is additive except the few default looks listed
under **Changed**: check your screens for buttons with no handler, arrows and animated
icons. `@once-ui-system/foundations` (the icon motion tokens and the new utility classes),
`fx` and `blocks` are 3.2.0 too; `blocks` now needs core 3.2 (`ScrollToTop` uses
`InsideControl`).

### Added

- **`@once-ui-system/core/agent`: an agent can read and operate the page.** `createAgent()`
  returns `snapshot()` (every mounted control and page section with its name, state and
  the actions it takes now), `act({ steps })` (several changes in one call, each run
  through the control's own path, so `onXChange` hears `details.source === "agent"` and can
  cancel) and `query()` (a list's choices, 50 at a time). Input, Textarea, Select,
  Checkbox, Switch, RadioGroup, Slider, SegmentedControl, Tabs, Button and the theme
  register themselves; password values come back redacted. An `allow` callback decides
  each step. `agentTools` describes the three tools as JSON Schema, and `registerTools()`
  offers them to the browser's agent over WebMCP where it exists, with a required `allow`.

- **Marks that tell an agent what it may touch.** `data-agent-hidden` keeps a control or a
  whole region out of `snapshot`, `act` and `query`. `data-agent-secret` lets an agent write a
  field but never read it: its values, choices and changes come back as `[redacted]`.
  `data-agent-confirm="Deletes the project"` puts `confirm` on the entry and on the step
  `allow` is asked about, so the app can ask a person first; without `allow` the step is
  refused. Each mark also applies to everything inside the element that carries it.

- **`once-ui-validate-ai-code` reports controls with no name (`a11y.name`).** An Input,
  Textarea, NumberInput, Switch, Checkbox, RadioButton, Slider, SegmentedControl, TabList or
  self-closing IconButton without `label`, `aria-label`, `aria-labelledby` (or `tooltip`,
  `placeholder` where they name it) or a `<label htmlFor>` is one a screen reader announces
  only by its role and an agent cannot find. The gold examples and blocks now name every
  control. The settings bundle asks for agent-operable settings, and a test renders its
  example and changes all six settings through `@once-ui-system/core/agent`.

- **Every value change says who made it, and can be refused.** `onValueChange`,
  `onCheckedChange`, `onOpenChange` and the other `onXChange` callbacks of Input, Textarea,
  NumberInput, OTPInput, ColorInput, Select, Combobox, TagInput, Checkbox, Switch,
  RadioButton, RadioGroup, Slider (both thumbs), Tabs, DateInput, DatePicker and every
  component on the shared value contract now pass a second argument,
  `details: ChangeDetails`: `source` (`"pointer"`, `"keyboard"`, `"agent"` or
  `"programmatic"`), the DOM `event` when there is one, and `cancel()`, which keeps an
  uncontrolled component as it was. `withChangeSource("agent", fn)` marks the changes `fn`
  makes, so an assistant's edits can be told apart from a person's. SegmentedControl keeps
  its event second and passes `details` third. The argument is optional in the types, so a
  wrapper that calls the callback with the value alone still compiles. A test that asserts
  `toHaveBeenCalledWith(value)` on one of these callbacks now sees the extra argument.

- **`ColorPicker`, and `ColorInput` opens it.** A colour picker drawn by Once UI, the same in
  every browser: a saturation and brightness area, hue and opacity tracks (keyboard sliders),
  a HEX / RGB / OKLCH switch with a field that takes any of them, an eyedropper where the
  browser has one, and swatches (the theme's brand, accent and neutral, then your own).
  `onValueChange` while dragging, `onValueCommit` once a pick is done. `ColorInput` now opens it
  in a dropdown, with `swatches` and `pickerLabels` passed through; `picker="native"` keeps the
  browser's picker and the old opacity button.

- **Solid icons: `<Icon variant="solid">`.** Every built-in icon now has a filled version, in
  its own entry so only apps that use it ship it (about 14 KB gzipped): import
  `solidIconLibrary` from `@once-ui-system/core/icons/solid` and pass it to
  `IconProvider` as `solidIcons`. Cut-outs (a door in a house, the splits in a brush) are SVG
  masks, so they show whatever is behind the icon. Without the set registered, `variant="solid"`
  draws the line icon.

- **Claude on `Mascot`: `<Mascot seed="claude" />`.** A canonical mascot for Claude, the
  assistant the apps work with: a flat terracotta block with tall square eyes, little arms
  and four short legs, after the critter in Claude Code. Use it wherever an app marks what
  Claude wrote or did (a reply "via Claude", an assistant card). It idles, listens, thinks
  and speaks like every mascot, draws as a still with `mascotSvg({ seed: "claude" })`, and
  its owner is `anthropic`, so apps that guard typed names keep "claude" reserved.

- **`MediaLibrary` and `MediaPicker` on `@once-ui-system/core/media`.** A media library
  that works on any storage: a folder tree (`FileTree`), a searchable tile grid with paging,
  drop to upload with progress, select one or several, rename, move (menu or drag onto a
  folder) and delete, with loading, empty and error states. It never fetches: every read
  and write goes through an `adapter` (`list`, and optionally `upload`, `remove`, `move`,
  `rename`, `listFolders`, `createFolder`, `renameFolder`, `removeFolder`), and each control
  shows only when the adapter has the method behind it. Writes are optimistic and roll back
  with a danger toast. `MediaPicker` is the "choose an image" dialog over it.
  `createMemoryMediaAdapter()` backs prototypes and tests. Ported from Aveiro's media
  library.

- **`Textarea` grows from a minimum: `lines={{ min: 3 }}`.** An empty growing textarea
  starts at one row and reads as an input, so apps (and agents) set a fixed `lines` to make
  it taller, which also turned growing off and added a drag handle. `{ min }` starts it
  taller and keeps it growing; `{ min, max }` stops at `max` rows and scrolls. A number
  still fixes the height. The validator now flags a fixed `lines={n}` without `resize`.

- **`NavGroup` takes `badge` and `indicator`, like `NavItem`.** A "New" on a group used to
  go inside its `label`, so it trailed the text while the items' badges sat at the row's
  right edge. The group's badge now sits at the end of its header, before the chevron, in
  the same pill as an item's (a number is a count: 0 hides it, above 9 prints 9+). In an
  icon rail it rides the menu's trigger row.

- **Icons that move.** `Icon` takes `animate` and `active`: seventeen built-ins move with
  CSS alone (check draws in, checkbox fills and ticks, bell swings, plus turns into a
  cross, chevrons flip, arrows lean, refresh turns, eye blinks, heart fills with a beat,
  trash lifts its lid, menu folds into a cross). Timing follows the theme's border shape
  (new foundations tokens `--icon-motion-*`); nothing moves under reduced motion. The
  motion comes from `once-ui-system/icons`, whose drawings now mark their moving parts.

- **`InsideControl`** marks its content as part of a control you drew yourself (a
  `role="button"` element with its own onClick): an unwired Button inside it stays a plain
  div that decorates your control. A Button with `aria-hidden` stays decoration too.
  `ScrollToTop` uses it for the Button it wraps.

- **`PageTabs`: tabs that are links, one URL per tab.** The clicked tab is selected at once
  and the row is `aria-busy` until `value` (read from the URL) moves to it; a navigation that
  ends without moving gives the selection back. `onSelect` lets an app call `router.push` in a
  transition and pass `pending`. `look="tabs" | "segmented"`, badges, and it scrolls sideways
  on a phone.

- **`TabBarMore`**, the last `TabBar` item for apps without a Sidebar drawer: a bottom sheet
  with a tile for each remaining place (badges, the current page) and a foot slot for the
  workspace and account. Tapping a tile closes the sheet; the item is selected when the current
  page is on the sheet.

- **`StatTile size="s"` and `StatTiles`.** A dense tile, and a strip that shows `columns`
  across, at most 3 on a tablet and 2 on a phone.

- **`BreakdownList` on `@once-ui-system/core/data`.** Ranked rows, each with its name, its
  amount and a share bar behind it, for top pages, referrers or spend by category.
  `scale="max" | "total"`, `showShare`, `limit` with an Other row, `prefix` and `href`.

- **`details` on `Treemap`, `DivergingBars` and `Heatmap`.** `details(row)` (`details(row,
  column)` on Heatmap) adds lines to the hover card, and they are read out in each mark's
  accessible name too.

- **`Meta.layout` / `createLayoutMetadata`**: metadata for a layout, with no canonical, no
  `og:url` and no language alternates, so a layout never stamps one page's URL on every page
  under it. The validator's layout rule points to it.

- **26 new icons.** `undo`, `redo`, `archive`, `at`, `zoomIn`, `zoomOut`, and for venues and
  product features `candle`, `scent`, `leaf`, `hourglass`, `weight`, `door`, `stairs`,
  `elevator`, `sofa`, `washer`, `coffee`, `car`, `tree`, `hold`, `carabiner`, `shoe`,
  `mountains`, `dumbbell`, `lockers` and `thermometer`, each with its solid version.
  `RichTextEditor` now uses the built-in `undo` and `redo`.

### Changed

- **The `brush` icon is an upright flat brush** (handle, ferrule, bristles with two splits) instead of
  the diagonal round brush, so it reads at 16 px and matches the set's upright drawings.

- **Common inline styles are utility classes now.** Core wrote the same declarations inline
  on nearly every page; they are foundations classes instead, so a page carries less inline
  style and an app's own CSS can override them. Behaviour is unchanged:
  - `minWidth={0}` / `minHeight={0}` (`"0"`, `"0px"`) on Flex and Grid add `min-width-0` /
    `min-height-0` (the class `fillWidth` already added) instead of `min-width: 0px`.
  - `align` on Text, Heading, Flex and Grid is `text-align-{left,center,right,justify,start,end}`,
    and `wrap` on Text and Heading is `text-wrap-{wrap,nowrap,balance,pretty,stable}`. Any
    other value still goes inline.
  - Line icons get the `icon-stroke` class for the theme's caps and joins instead of an inline
    `var(--icon-linecap)` / `var(--icon-linejoin)` style on every icon; the icon's own round
    caps stay as the fallback where foundations' CSS isn't loaded.

- **Components use the icon motion.** `Accordion` flips its chevron (and turns a `plus`
  into a cross) unless `iconRotation` is set; `Select` flips its chevron; `Checkbox` draws
  its tick in when checked; `NavIcon` is `<Icon name="menu" active>`; `Button`,
  `IconButton` and `ToggleButton` move a bell, trash, refresh, eye or arrow icon on hover,
  and `ToggleButton` passes `selected` to a heart or plus.

- **`Arrow` (Button `arrowIcon`, Tag `arrow`) is the `arrowRight` icon, CSS only.** A
  chevron at rest; on hover or keyboard focus of the link or button around it the shaft
  grows in. It no longer needs an `id` or `trigger` (a Button without an `id` never drew
  its arrow before), and it takes the same width at rest, so the button no longer widens on
  hover. `trigger` is optional and still works for an element that is not an ancestor.

- **A `Button` or `IconButton` with no `onClick`, `href` or `type` is a real
  `<button type="button">`.** It used to render a plain div, so screen readers and agents
  operating the page read an unwired "Delete workspace" as text. It still renders a plain
  div inside a clickable `Card` and inside core controls that draw their own (Kbar's
  trigger, `CompareImage`'s handle, an `Accordion` header), so no button nests in another.
  It never submits a form: pass `type="submit"` for that, as before. In development a
  Button that lands inside some other clickable element warns.

### Fixed

- **A `Map` inside a `StyleScope` paints in that scope's colours.** Routes, areas,
  circles, 3D buildings and the dark basemap tint read their tokens on the page root, so a
  map in a scoped section (another brand, accent or theme) drew its `tone="accent"` route
  in the page's accent instead of the section's. They now read the tokens on the map's own
  container.

- **A `Select` no longer blinks a text cursor when clicked.** Its field is read-only, but
  browsers still show a caret in a focused read-only input, so the field looked like it
  wanted typing. Every read-only combobox field now hides the caret; focus still shows on
  its border.

- **`RichTextEditor` fills its parent with `fill` or `fillHeight`.** The writing area takes
  the height the toolbar (and the link row, while it is open) leave, and scrolls, so a
  layout no longer has to measure the room and hand a height back. Doing that grew the
  editor without end once the link row opened. `minHeight` and `maxHeight` still set the
  writing area's height when the editor does not fill.

- **Hover-card lines on charts are keyed by position,** so a chart whose hover card repeats
  a line no longer warns or drops it.

## [3.1.1] - 2026-11-24

Patch. Fixes only; nothing to change in your code. `foundations`, `fx` and `blocks` stay
at 3.1.0.

### Fixed

- **`SidebarContent` uses the thin Once UI scrollbar** instead of the browser's own, so a
  long sidebar scrolls like the rest of the app.
- **`MascotPanel` tidies its One color row**, and small panels shrink their segmented
  controls instead of overflowing.
- **Mascot layers that share an origin move as one.** Moving layers used to take their
  step in the loop from their position in the list, so a thing drawn in several layers (a
  ghost and its eyes, a flame and its core) came apart as it moved. Layers that give the same
  `motion` and `origin` now keep one phase; layers without an `origin` still drift out of
  step, as before.
- **A `block` Skeleton has rounded corners by default.** Lines and circles were round already,
  but a block without a `radius` drew square corners. It now defaults to `radius="l"`, and a
  radius you pass still wins.
- **Generating skeletons don't move in step.** Each field of `effect="generating"` now
  wanders the whole box on its own path, starting at a different point and speed for every
  skeleton, so two side by side no longer light up together.

## [3.1.0] - 2026-11-24

Minor. Everything is additive except a few default looks that change on purpose; they are
listed under **Changed** so you can check your screens. `@once-ui-system/foundations`,
`fx` and `blocks` are 3.1.0 too; `blocks` now needs core 3.1 (its StylePanel uses
`ColorButton`). The 3.0.1 patch never shipped: its fixes are here.

### Added

- **Any colour token at any opacity.** `background`, `solid`, `border` and the border
  sides take an opacity after a slash, on `Flex`/`Row`/`Column`/`Grid` and everything built
  on them: `background="brand/12"`, `border="accent/22"`, `solid="accent-strong/40"`,
  `background="neutral-alpha-strong/50"`. `brand/N` reads the new `--brand-alpha` token, so
  the named alpha steps are points on one continuous scale. The value is written inline as
  `color-mix()`, with no class per step, so the box stays a server component and follows the
  theme, scheme and `StyleScope`. `cssColor` props (StyleScope, Background, charts, gauges)
  read the same forms, plus `--my-hue/50`. Typed as `ColorAlpha`.
- **A brand-to-accent gradient.** `background="gradient"` (and `gradient/16`); in
  stylesheets `--gradient-brand-accent` and the `.gradient-background` utility, whose angle
  follows `--gradient-angle`. Foundations adds `--{tone}-alpha` for all seven tones and
  `--accent-color-strong|medium|weak`, mirroring `--brand-color-*`.
- **`TabBar`**, phone bottom navigation that pairs with `Sidebar`: `TabBarItem` (icon over
  a short label, each filling its whole slot, `selected` as a soft tile with
  `aria-current="page"`, `badge` as a count or a dot) and `TabBarSidebarTrigger` ("More",
  which opens the Sidebar's phone drawer). Shown at and below `showBelow` (`s`), with a
  `spacer` so page ends never sit under it and room for the safe area. `Sidebar` takes
  `mobileSide="bottom"` to open its phone drawer as a bottom sheet; the default stays `"left"`.
- **`WorkspaceSwitcher`**, one switcher for workspaces, orgs, venues and sites: the current
  item's mark and name as the trigger (the mark alone in a folded Sidebar), the current item
  pinned on top, `groups` with counts, search above `searchAbove` items (6) over names and
  `keywords`, `onCreate` and a `footer`. A `Dropdown` on desktop, a bottom `Drawer` at and
  below `mobileBelow` (`s`), with focus on the current item so the keyboard doesn't cover
  the list.
- **The Workspace kit** (`modules/workspace`), extracted from Aveiro's chat home:
  `useWorkspace` / `workspaceReducer` (tabs keyed by what they show, a version bumped on
  refresh that an open editor keeps, a cap of 8 tabs, background opens, expand and
  collapse) and `WorkspacePanel` (tab strip, header with `meta` and `tools`, a Preview / Edit
  switch, a Full editor link, a phone expand toggle, keyboard navigation). `ActionCard`
  (`modules/chat`) is the card an assistant answers with. `useElementPicker` and
  `armElementPicker` let a person point at a section or element of a same-origin preview
  so the next message knows what "this" is; `markElement`, `pageSections`, `frameDocument`
  and `selectCursor` are exported with them.
- **`ColorButton`**, a compact colour trigger: a small secondary button with a swatch and
  the hex (or its `label` beside a swatch of every hue before a colour is picked) that opens
  the browser's colour picker. `onValueChange` fires while dragging, `onValueCommit` once
  when the picker closes. `StylePanel`'s custom Brand and Accent colours use it in place of
  the full `ColorInput`; `labels.custom.remove` is deprecated and ignored.
- **`StylePanel` row hints and one label width** (`@once-ui-system/blocks`). `hint` on any
  row adds an info tooltip beside its label; `hints` on the panel turns on a tooltip for
  every built-in row (words in `labels.hints`), and `hint={false}` drops one. `labelWidth`
  gives every side label one width that truncates instead of wrapping.
- **A custom colour on `StylePanel`'s Neutral row.** List the rows in
  `customColors` (`["brand", "accent", "neutral"]`), or set `custom` on
  `StylePanel.Neutral`, to offer a grey of your own, reported as
  `neutralSeed`. `customColors={true}` still means Brand and Accent only, so
  hosts that render two seeds are unchanged. Its words are
  `labels.custom.neutral`. New types: `StylePanelCustomColors`,
  `StylePanelNeutralCustomLabels`.
- **`GradientFx`** (`@once-ui-system/fx`): soft colour bands that drift through each other
  under film grain, the blurred-mesh hero look. `colors` (2 to 6 stops, tokens or CSS
  colours; default page background, brand, accent), `speed`, `grain`, `blur`, `angle`,
  `seed`, `reducedMotion`. One small shader at up to 30 fps that sleeps off screen and in
  hidden tabs; a still frame under reduced motion; blurred CSS blobs on the server and
  without WebGL.
- **Mascot mediums.** `medium` on `Mascot`, `mascotSvg` and `MascotDesign` draws the same character another way: `fur`, `plush` and `clay` give the body a material, `pixel` turns the whole mascot into a sprite with a one-pixel outline, `lowpoly` cuts the body into lit facets and `toon` inks it with cel shading. `vector` stays the default. Each one is an SVG filter or plain shapes, so it animates live with no WebGL, renders on the server through `mascotSvg`, and holds still under reduced motion like the vector mascot. `MASCOT_MEDIUMS` lists them; `parseMascotDesign` keeps a known one and drops anything else.
- **Skeleton `effect="generating"`.** For work that takes seconds, such as an image a
  model is drawing: a dot matrix whose dots swell and take the brand and accent
  colours as soft fields drift under them.
  It moves only by `transform`, follows the theme and the brand, holds still under
  reduced motion and sets `aria-busy`. Children (a caption) sit above it.
- **Mascot layers that move, and whole outfits.** A `MascotIdentityLayer` takes `motion` (`float`, `bob`, `sway`, `spin`, `pulse` or `flicker`) and an `origin` (`"x y"` in the 200 × 200 box) it turns or grows around; loops stop for reduced motion. A `MascotDesign` keeps up to 48 layers (was 16), enough for a hat, glasses, something held, a back piece and a pet. Built-in `accessory` names and `layers` are now drawn together instead of the built-ins replacing the layers, and `mascotSvg` takes `layers` (drawn still), so a saved look renders the same in an email, an OG image or a Discord card. `MASCOT_LAYER_MOTIONS` and `MascotLayerMotion` are exported. Non-breaking.

### Changed

These change how existing code looks. Nothing needs editing; check the screens they touch.

- **`border="rounded"` is calmer on large surfaces.** `radius-l` is 24px and
  `radius-xl` 28px (were 28px and 32px), and their nested steps follow
  4px and 8px of padding evenly. Cards, panels and dialogs keep a soft
  corner without reading as bubbles; `radius-xs`, `s` and `m`, the controls'
  pill shapes, are unchanged. Other border styles are untouched.
- **Stacked bars and ring charts have gaps and rounded segments.** `BarChart` stacks leave
  2px between segments and round each one on its own (square only on the baseline), so
  floating waterfall steps read as bars. `PieChart` rings take `gap` (default 2px) and
  `cornerRadius` (default 4px); pass `0` for the old look.
- **Pale brand and accent seeds get dark text and rest on the seed.** With `solid="color"`,
  a `brandSeed` or `accentSeed` whose white text would fall below 2.25:1 (a lime, a yellow,
  a pale cyan) now writes black on-solid text and a resting fill on the seed itself, hover a
  shade darker, instead of white text on an olive rest. Mid and dark seeds, built-in
  palettes and neutral are unchanged; a scale that pins 400 or 500 keeps its solids.
- **Calendar events match their calendar's `Tag`.** The stripe and dot use the Tag dot
  colour in every solid style (under a contrast style they drew grey or white), all-day and
  multi-day bars use the tone's tint with strong text instead of a solid, and a half-hour
  title sits centred in its tile.

### Fixed

- **`SidebarContent` scrolls with the thin Once UI scrollbar** (`scrollbar-minimal`) instead of the browser's default one.
- **A fullscreen `CodeBlock` on a tab with no code keeps its preview full width.** The side-by-side fullscreen layout applied even when the selected tab had no code (such as a "Preview" tab), which left the right half empty.
- Nested themes: a `StyleScope` that pins a theme and seeds a scheme (`theme="dark"` with
  `accentSeed`) inside a light section of a dark page took the light theme's text and
  background tokens, because the light rule matched it through its ancestors at the same
  weight and came later. The nearest `data-theme` now wins one level deeper, as `showIn`
  already did (core#558).
- `Setting`: a slider (or any control that fills its parent, such as `Input` or a
  fill-width `SegmentedControl`) in a labelled row collapsed to its thumb in 3.0.0,
  because the control area was only as wide as its content. The area now grows into
  the row's free space up to `controlWidth`; wrapping and the trailing-edge placement
  of buttons are unchanged.
- `SegmentedControl`: the rail's corners now nest round the options at every size,
  padding and border style: the options' radius plus the padding and the border.
  A `compact` rail always took the l radius (16px round 8px options in playful), and
  in conservative the rail added 2px for 4px of padding.
- `ToggleButton`: a label too long for the button ran out of the box and pushed the
  suffix icon out with it. A `fillWidth` button (a sidebar row) now ends its label in
  an ellipsis by default, node labels included; a fit-width button keeps its full
  label, as before. `truncate` sets it either way. The
  icons keep their size.
  The docs sidebar's page titles truncate beside their tags.
- `Option`: a `danger` option (Delete in a menu) now keeps the hierarchy of the rows
  around it: the label carries the contrast (`danger-on-background-medium`, pale on dark,
  deep on light) and the prefix icon the colour (`danger-on-background-weak`). Both were
  the saturated tone, so the label read dimmer than its neighbours on dark.
- **A menu's trigger stays highlighted while the menu is open.** A `NavItem`,
  `ToggleButton` or anything built on it that opens a `Dropdown` (a sidebar's
  Help or account row) keeps its hover fill while the menu shows, so the row the
  menu came from stays marked once the pointer moves into it. A selected trigger
  keeps its deeper selected-hover fill.
- **`MascotPanel` fits its box and lines its columns up.** The custom body colour's field (and the eye and accessory colour fields) was capped at 10px and showed as a thin bar after the swatches; it now takes up to 160px and wraps under them when the row is tight. The side layout sizes to the panel's own width instead of the viewport's, so it no longer spills past a narrow card or docs preview, and stacks below 34rem. The sticky preview now sits flush with the top of its scroll box, level with the first group of controls (it was pushed 16px down); offset it with `--mascot-panel-sticky-top` under a fixed header.
- `RadioButton`: the checked dot uses the brand's on-solid colour, as `Checkbox`'s tick does, so the checked radio reads as a ring around a dot in light and dark themes alike (it used the neutral on-solid colour, which matched the fill in dark themes).
- **A fullscreen `CodeBlock` shows its preview beside the code on a wide screen.** From
  1024px the preview and the code sit side by side, each scrolling on its own, instead of
  the code below a tall preview. Narrower screens keep the stacked layout.
- **Chart states have room.** The loading, empty and error states of every chart are padded
  from the frame, so a long `errorState` no longer runs to the edges. Pass content only;
  leave padding off the node.
- **`WeatherFx` rain falls at a calmer pace** (`@once-ui-system/fx`), in step with snow and
  leaves: about half its old speed. `speed` still scales it.
- `ConversationItem`: a row keeps its height when opening it clears the unread count; it
  used to shrink as the count's badge went away.
- `ColorInput`: the hex text sits centred in the field when there is no label to float
  above it; it sat low, where a label would have pushed it.
- `MapPin`: the icon fits its disc (`s`) and pill (`xs`); it rendered at 24px in a 22px disc.

### Docs

- The 2.x docs are pickable in the version switcher and live at docs.once-ui.com/v2.

## [3.0.0] - 2026-11-19

Breaking. Built on the `feat/3-0-breaking-cleanup` branch; [MIGRATING.md](MIGRATING.md#2x--30)
lists what to do and `scripts/codemod-3.0.mjs` does most of it.

`@once-ui-system/foundations`, `fx` and `blocks` are 3.0.0 too. Everything below,
including what was first held for 3.1, ships in 3.0.0.

Pre-releases on npm `next` (`npm i @once-ui-system/core@next`), each with every
entry below that had landed by then:

- **3.0.0-rc.1** (2026-11-18), with `@once-ui-system/foundations`, `fx` and
  `blocks` at 3.0.0-rc.1 too. New since rc.0: Once UI's own icons (178 names,
  one line set; `check` and `checkbox` swap meanings, see MIGRATING § 15);
  `HeaderMenu`, the landing header's phone menu, with `NavIcon` folding into
  the cross in place and `Drawer` keeping the nearest StyleScope's look;
  `ProgressBar` `size="s"`; the marketing-hero bundle starting from the
  product's world. Fixes from apps moving to rc.0: dark StyleScope solids,
  Tag, Timeline, Input and RichTextEditor follow the nearest theme on a light
  page; dropdowns open from the field and their options nest in the panel's
  corners; charts read dates the same on the server and in the browser; and
  the codemod's `tone` shorthand, `dataStyle.height` arithmetic, Select
  height and nested packages.
- **3.0.0-rc.0** (2026-11-17), with `@once-ui-system/foundations`, `fx` and
  `blocks` at 3.0.0-rc.0 too. The first release candidate. New since beta.3: `Treemap`, `Heatmap` and
  `DivergingBars` in the data module; `tint` on Card, a coloured hover in a
  tone or named hue; Mascot `shadow`, accessories that sit on a drawn body's
  real outline, and username skins and layers as data; and in blocks
  `FamilyFooter`, one footer for a family of products.
- **3.0.0-beta.3** (2026-11-15), with `@once-ui-system/foundations`, `fx` and
  `blocks` at 3.0.0-beta.3 too. beta.2 was tagged before its version bump
  landed, so it never reached npm; beta.3 is the first pre-release after beta.1.
  New since beta.1: Mascot seeds that read words, `faceAccessory`, worn
  accessories that lean with the gaze, and canonical mascots for identity names; an editor-grade `Scrubber`;
  `EmptyState` (Table's empty states use it); nested `Submenu` and
  `openOn="hover"` on Dropdown; `tone` on Nav, ToggleButton and Option; the
  hairline Tag; Select's default chevron and `alignSelected`; the d20 Mascot;
  light-mode alpha tokens as visible as in dark; root imports ship only the
  components a page uses; `brandSeed` is the exact brand colour;
  CelebrationFx and WeatherFx on 3.0; gallery, picture-first heroes
  and more sections in blocks; chart tooltips that glide, `color: "brand"` that
  paints the brand, and errors shown over empty charts; everything from 2.7 and
  2.8 (SegmentedControl's sliding selection, Logo monogram, Map globe, Option
  danger and selected looks); and fixes from the first real-app migrations onto
  beta.1 (ghost fields in a composer, MascotCube colours, Dropdown focus, Switch,
  FormErrorSummary, DatePicker, Avatar initials). Pulled forward from 3.1 for
  beta.3: `Calendar` (`/calendar`), `Combobox`, the Sidebar shell,
  `RichTextEditor` (`/richtext`), canvas editor primitives (`/canvas`), `Scene`
  (`/scene`, three.js as an optional peer), peer cursors, Map routes, areas and
  status pins, `StatTile` and the control-room primitives, theme presets, the
  refreshed Timeline, the solid Tag, Logo `tone`, the glow solid style, Table
  virtual rows and editable cells, Mascot accessories, agent guidance states,
  Open Graph images (`createOgImageRoute`, `mascotSvg`), and in blocks
  `MascotPanel` and the settings blocks. MatrixFx draws offscreen and dashboards
  render less.
- **3.0.0-beta.1** (2026-11-02), with `@once-ui-system/foundations`, `fx` and
  `blocks` at 3.0.0-beta.1 too. New since beta.0: charts draw their own SVG,
  so recharts is no longer a dependency (uninstall it); all shipped CSS in one
  `@layer once-ui`, so an app's own CSS wins; `data-theme="invert"`; one import
  path per component for Turbopack; the `once-ui-mcp` server; `Meta.generate`
  canonical URLs; chart props (`xKey`, series labels, `valueFormat`, stacks,
  horizontal bars), chart summaries and `Sparkline`; Map on 3.0; the cube
  Mascot; page sections in blocks; fixes to Dialog, DatePicker, Select, Kbar,
  Drawer, Dropdown, Media and OgCard.
- **3.0.0-beta.0** (2026-10-21): the first 3.0 preview.

### Added

- **Glow solid style.** `solidStyle: "glow"` (`data-solid-style="glow"`) joins flat and plastic: a solid lights its own colour into a soft two-layer halo with a light edge along the top. It applies to primary buttons and icon buttons in every tone, checked switches, checkboxes and radios, and selected Tag toggles with a tone; secondary and neutral controls never glow. Put the attribute on any element to light up one area only. The halo is static (no filter, no animation), brightens on hover, is tighter and paler in the light theme, and goes away under `prefers-contrast: more` and forced colours. New tokens `--solid-glow-near`, `--solid-glow-far`, `--solid-glow-near-mix`, `--solid-glow-far-mix` and `--solid-glow-rim`; the shared `glow.scss` mixin in foundations draws it. The Style panel's Effect row gets a Glow option.
- `MapRoute` in `@once-ui-system/core/map`: a route line in a `tone`, solid for the part travelled and dashed ahead with `progress`, or dashed throughout for a planned route. It sits on a page-colour casing and follows the theme.
- `PeerCursor` and `PeerCursors`: collaborators' pointers for multiplayer views, an arrow in each person's colour with their name (and an optional avatar or live message) that glides between positions without re-rendering. No backend: feed `peers` from any realtime source. `usePeerPointer` reports your own pointer, throttled, in the same units (a fraction of the box, px, or your own coordinates through `unproject`); `peerColor(id)` gives everyone the same hue on every screen.
- `Canvas` in `@once-ui-system/core/canvas`: an infinite canvas for editors. The camera pans and zooms (wheel, ⌘/Ctrl + wheel, pinch, Space or middle-button drag, zoom controls, fit) without re-rendering the items on it. `CanvasItem` places anything in world units, `onSelectionBox` draws a drag-to-select box, `TransformHandles` resizes (Shift keeps the ratio, Alt from the centre) and rotates in screen space with keyboard support, `SnapGuides` shows alignment lines and gaps from `snapRect`, `useCanvasDrag` reports drags in world units, and `CanvasAnchor` pins screen-sized content such as cursors or comments to a world point. The geometry (`resizeRect`, `rotateRect`, `snapRect`, `mapRect`, `rectsBounds`, `fitView` and more) is exported.
- `@once-ui-system/core/scene`: `Scene`, a 3D viewport on three.js that wears the
  theme, with `SceneMesh`, `SceneGroup`, `SceneModel` (glTF), `SceneLabel` (HTML pinned
  to a 3D point), `useSceneFrame` and `useScene`. Token colours (`color="brand-strong"`)
  follow the brand, accent and neutral; lights, floor shadow and grid follow light and
  dark. Orbit, turntable or fixed camera; draws on demand and pauses off screen, in hidden
  tabs and for reduced motion. `three` is an optional peer, loaded only when a scene
  renders. Non-breaking.
- **Control-room pieces**, free in core, each readable without colour:
  - **Chart thresholds and annotations.** `LineChart`, `BarChart` and
    `LineBarChart` take `thresholds` (a line at `value`, or a band from `from`
    to `to`) and `annotations` (a moment on the x axis), labelled in the plot.
    `danger` is a heavy solid line over a hatched band, `warning` a dashed line,
    the other tones a dotted one. The value axis stretches to every limit, and
    `yDomain` zooms it. The chart's summary says which series crossed which
    limit, how often and first when.
  - **Alarms: `useAlarms`, `Annunciator`, `AlarmList`, `AlarmMark`.** The model
    follows ISA-18.2 (new, standing, cleared unseen, normal, shelved) as a hook
    and as the pure `alarmsReducer`. `Annunciator` is a lightbox panel, a tile
    per point, and `AlarmList` the alarms in working order with Acknowledge and
    Acknowledge all; incoming alarms are announced. Priorities are numbered
    shapes, states are written out and drawn as patterns (flash or double
    outline, dashed edge, hatch).
  - **`Schematic`.** Parts (vessel, tank, pump, valve, exchanger, turbine,
    sensor, box) and the lines between them, from data. Flowing lines run
    dashes in their direction with an arrow; a pump turns while running. Parts
    are buttons with `onNodeSelect`, and a screen reader hears each part's
    reading and state, then the flows.
  - **`ConfirmButton`.** For actions that are hard to take back: press twice
    (the first press arms it, a double click never confirms) or hold to
    confirm. Escape, blur or the timeout disarms it.
- **`MascotPanel`** in `@once-ui-system/blocks`: a character designer for the Mascot,
  built like StylePanel. Body, eyes, face, accessories (several at once), working style
  (`cube`, `d20`) and personality. Pickers are scrolling rows of tiles, each showing the
  mascot with that option on. The preview tries every state and mood without saving it,
  and its "more" menu holds Randomize, Reset and the free exports: Copy JSON, Copy JSX,
  SVG and PNG. The `exports` slot adds a product's own menu items. Composable from
  `MascotPanelRoot` and its parts, with `value`/`onValueChange` or `defaultValue` and
  `storageKey`, `labels`, `visibility`, `stacked`, `size` and `preview` (`side`, `top`,
  `none`).
- **StylePanel `size`**: `s` tightens rows and groups for apps where the default
  spacing is too much; `m` is the default.
- **`MascotDesign`** in core: the designed part of a Mascot as plain JSON (`v: 1`), with
  `parseMascotDesign` (reads stored or AI-written values safely, never throws),
  `mascotDesignProps`, `MASCOT_DESIGN_DEFAULTS` and `MASCOT_DESIGN_RANGES`. The Mascot
  reads its defaults from the same constant.
- `Calendar` in `@once-ui-system/core/calendar`: month, week and day views of events. Overlapping events sit side by side, events of a day or more run as bars, and a crowded month day folds into "n more". `onSlotSelect` lets people drag or click empty time (or press a month day) to pick a slot, and `onEventChange` lets them drag an event to a new time or day or drag its end. There's a now line, the toolbar has its own slot for app controls, `locale` and `labels` translate it, and the month view is an ARIA grid you can move through with the keyboard. The layout helpers (`layoutDay`, `layoutSpans`, `viewDays`) are exported too.
- `ProgressBar` `size`: `"s"` draws a 4px track for a thin bar in a row or a card; `"m"`, 8px, stays the default.
- **Once UI's own icons.** The built-in icons are now drawn in-house
  ([once-ui-system/icons](https://github.com/once-ui-system/icons), MIT): one
  24 grid, 1.5 stroke, and 178 names, up from 107 (the 71 new ones cover what
  apps registered themselves: `briefcase`, `camera`, `rocket`, `truck`,
  `checkCircle`, `text` and more). `data-border="conservative"` squares their
  caps and joins through new `--icon-linecap` and `--icon-linejoin` tokens.
  Core no longer carries Heroicons, Ionicons, Lucide or Phosphor data.
- **One phone nav.** `HeaderMenu` is a landing header's phone menu: the
  hamburger turns into the cross in the same spot and the menu grows down
  out of the header as a panel, rows arriving one after another, with the
  main call to action at its foot; closing folds it back up. `NavIcon`
  now draws the built-in `menu` icon and folds it into `close`. A `Drawer`
  (and so `Sidebar`'s phone drawer) keeps the look of the StyleScope it was
  opened from instead of dropping it in the portal.
- **Drill-in phone menu.** `MegaMenu` takes `collapseAs="drill"`: collapsed,
  it lists the groups, and tapping one replaces the list with that group's
  links under a back row, sliding in from the side it came from. Links are
  thumb-sized rows (label, description, icon), section titles are small
  labels, and focus moves to the back row and returns to the group. For large
  menus inside `HeaderMenu`; `"accordion"` stays the default.

- **`Card` `tint`.** A card can pick up its own colour on hover, keyboard focus, an open menu and `selected`: a faint fill and edge in a tone (`brand`, `accent`, `success`…) or a named hue (`cyan`, `magenta`…), drawn on a layer under the content so buttons and text inside keep their colours. Without `tint` nothing changes.
- **`Treemap`, `Heatmap` and `DivergingBars`** in `@once-ui-system/core/data`, moved from Sigilio's portfolio. `Treemap` sizes tiles by `dataKey` and colours them by a signed `toneKey` (gain emerald, loss orange, stronger further from zero). `Heatmap` draws rows by `columns` in five steps of one hue, with a Less to More scale. `DivergingBars` puts gains right and losses left of one shared zero and writes each value with its sign. All three are HTML, render on the server, take the chart card, `valueFormat`, `locale`, `loading`, `error` and the empty and error states, and make every mark a focusable button whose name carries its value, with a hover card on hover and focus.
- **FamilyFooter** (`@once-ui-system/blocks`). One footer for a family of products, the same four bands on every site: a brand band (logo, one-line promise, primary button, and an `extra` such as a big wordmark, the mascot or a newsletter field), up to five link columns, a "More from Dopler" row with one tile per live sibling, and a co-brand bar ("A product by Dopler", © year and legal entity, a link to the family's shared legal page, language and theme switches, social links, "Built with Once UI"). The first two bands take the brand's colours and a `decoration` behind them; the family row and the bar sit on neutral tokens and fixed radii so they look the same everywhere. `familyProducts` and `familyParent` are the defaults, so a new product reaches every footer on the next blocks bump; `live: false` holds one back. Every family link carries `ref=<current>-footer` (`familyHref`). Hungarian labels in `familyFooterLabelsHu`.
- **Mascot seeds read words.** A `seed` is split at dashes, underscores, spaces, digits and camelCase, and the words it knows describe the mascot: colours set the hue (`red`, `mint`, `ink`, `#3fe3f2`), animals the body and ears (`fox`, `panda`, `frog`, `robot`), moods the eyes, mouth and motion (`happy`, `sleepy`, `grumpy`), objects the accessories (`royal`, `dj`, `astro`). What the words leave open still comes from the hash, so a seed with no known words looks as it did. `readSeedWords(seed)` reports what it understood and `MASCOT_SEED_WORDS` lists the vocabulary.
- **Canonical mascots.** A seed that names a real identity draws its hand-made character instead of a generated one: `once-ui` (or "Once UI", "onceui", "once") is the Once UI mark mascot, `quasar` is Quasar, and each Dopler product (`stack`, `aveiro`, `chirio`, `tavilio`, `sigilio`, `frametic`, `worldline`, `holo-zone`, `magic-docs`, `motion`, `liverio`, `dopler`) its own mascot. Spelling, case and dashes do not matter, but the whole seed has to be the name. `Mascot`, `mascotSvg` and `mascotLook` take `canonical` (on by default); pass `canonical={false}` for seeds people type unless that person owns the identity. Props still win over the canonical look, so an owner can customise it. `MASCOT_IDENTITIES`, `mascotIdentity(seed)` and `MASCOT_IDENTITY_KEYS` (for reserving the names in a sign-up) are exported.
- **Open Graph images: `createOgImageRoute` and `defineOgSkin`** in `@once-ui-system/core/next`.
  One route draws a 1200 × 630 card for every page in the product's skin: the title set
  large in the heading font (`*words*` in the brand color, optionally in an italic
  `emphasisFont`), an eyebrow, a description, the domain and the product's mascot looking
  at the title. Layouts `page`, `hero` and `photo`; `image=` only loads from the app's own
  origin or the skin's `imageHosts`. Fonts come from disk, data or a Google family fetched
  once, and a font that fails to load never fails the card. `Meta.generate` already points
  pages at `/api/og/generate`, so a site gets per-page cards by adding the route.
  `ogImageUrl`, `readOgCard`, `renderOgCard` and `OG_SCHEMES` (the color schemes as hex)
  come with it. Docs: Utils › OG images.
- **`mascotSvg` and `mascotDataUrl`**: the mascot as a still SVG string, with the same look
  options as `Mascot` and a mood, every color written out, for places without React or
  CSS (Open Graph images, emails, favicons). `Mascot` and `mascotSvg` share their geometry
  from `mascotShape.ts`.
- **Mascots by username.** `<Mascot username="foxdev" />` draws that person's Once UI mascot, the one their name hatched or the one they saved in once-ui.com's character designer, so it is the same in every app. Opt-in: only `username` fetches anything, once per name per page, from a public, cached endpoint (`MASCOT_SKIN_SOURCE`, override with `skinSource`) that returns only the look, read through `parseMascotDesign`. Passed props still win; the mascot stays hidden for at most 800 ms while it loads and falls back to the name as a seed. `useMascotSkin`, `fetchMascotSkin` and `cleanMascotUsername` are exported. `layers` (on `Mascot` and in `MascotDesign`) draws worn shapes as path data, the format canonical mascots already use, so a design can carry its own hats as JSON.
- **Mascot face accessories.** `faceAccessory` draws your own SVG (a beak, a nose, glasses) on the face layer, so it follows the gaze, the thinking, sleeping and sad poses and a poke, as the eyes do. `mascotSvg` takes it as markup. `accessory` now leans a little toward where the mascot looks, like a head tilt; a canonical mascot's body paint stays put.
- **`Mascot` `shadow`.** `shadow={false}` hides the floor shadow, as `mascotSvg` already allowed. Built-in accessories now read a drawn body's real outline (`bodyPath`, a canonical mascot's path), not a guessed ellipse, and `catEars` grow out of the head past the outline under both corners, so ears never float over an egg, a tall body or a block.
- **Mascot accessories.** `accessory` takes a built-in one: `antenna`, `bow`,
  `beanie`, `headphones`, `sprout`, `helmet`, `crown`, `catEars` or
  `partyHat`, or a list of them. They are flat and chunky, fit any body shape,
  and sit behind the body, on it or in front of the face as each needs (the
  helmet's glass goes over the face). `accessoryColor` tints them all. Your
  own SVG still works. `MASCOT_ACCESSORIES` lists the names.
- **`Select alignSelected`** (2.x main's `position="aligned"`, renamed: `position` is the CSS position in 3.0): the list opens with the selected
  option sitting on the field and the others above and below it, as macOS draws a
  pop-up button. Near a viewport edge, and on a searchable or multiple Select, it opens
  as the usual dropdown. `Dropdown` takes the same behaviour as `alignSelected`.
- **An editor-grade `Scrubber`.** Everything is a new prop, so existing timelines
  look and behave as before. `ruler` draws round time ticks with a playhead
  handle, and a track `label` adds a header column. Blocks take
  `variant: "gap"` (a hatched range that is not in the output, with its reason in
  `label` and `description`), a corner `badge`, `content` drawn behind the label
  (new `ScrubberFilmstrip` and `ScrubberWaveform`), and `highlight`, a one-off
  shimmer for blocks that just changed. Blocks glide to new times. The timeline
  takes `markers`, `snap` (edges stick to edges, markers and the playhead, with
  a guide), `zoom` / `defaultZoom` / `onZoomChange` (Ctrl or Cmd + wheel, pinch,
  `+` and `-`, following the playhead), `range` / `onRangeChange` (Shift-drag)
  and `renderPreview` (a frame above the hovered time).
- **`EmptyState`.** Also in 2.8: a `visual` (Mascot, Cube Emote) or `icon`, a `title`,
  one line of `description` and an `action`, at `size` `s`, `m` or `l`. `Table`'s own
  empty and no-results states are built from it. `Mascot surface="flat"` no longer paints
  the eye glint.
- **`tone` on `Nav`**: marks the current row in a palette for every NavItem
  inside. `<Nav tone="brand">` tints the current page and colours its label and
  icon in the brand colour; the default stays the neutral grey fill, and a
  NavItem's own `tone` still wins. The agent rules, AGENTS.md and the app-shell
  example use it when an app has a brand colour.
- `ToggleButton` and `Option` take `tone`, the palette of their selected state,
  as on `Button`. `neutral` (the default) keeps the grey fill; `brand`,
  `accent` and the status tones tint the fill and colour the label and icons,
  the way a sidebar or a menu marks the current item.
- **Nested menus: `Submenu`.** Put a `Submenu` among a Dropdown's Options (or
  a context menu's) to open a nested menu, as deep as needed. It opens when the
  pointer rests on it, on a click or tap, and with Right arrow, Enter or Space;
  Left arrow or Escape closes one level and returns focus to its item. The
  pointer can cut diagonally into an open submenu across the items below
  without closing it. A pick at any depth reaches the Dropdown's `onSelect`.
  With a Submenu inside, the panel is a `menu` of `menuitem`s and each item
  carries `aria-haspopup`, `aria-expanded` and `aria-controls`.
- **`Dropdown openOn="hover"`.** Opens when the pointer rests on the trigger
  (`openDelay`, 100 ms) and closes once it has been away from the trigger and
  every panel of the menu for `closeDelay` (300 ms). A hover-opened panel
  leaves focus and page scroll alone; a click pins it, and the keyboard and
  touch open it as a click does.
- **Typeahead in menus and lists.** In an open Dropdown, context menu or
  Submenu, typing the first letters of an item moves focus to it.
- **`Select` draws a chevron.** A closed Select read as a text field unless a
  chevron was passed by hand. It now shows `chevronDown` by default, turned up
  while the list is open, and a press on it opens and closes the list like a
  press on the field. A `suffix` you pass still takes its place, so remove a
  hand-made chevron suffix. The agent rules now separate the two pickers:
  `Select` for a labelled form value, a secondary `Button` with a `Dropdown` for
  toolbar sort, filter and action pickers, and the validator flags a Select
  with no label (`Select.toolbar`) or a doubled chevron (`Select.chevron`).
- **Tailwind CSS v4 adapter, `@once-ui-system/core/tailwind.css`.** Import it
  before Tailwind (`@import "@once-ui-system/core/tailwind.css"; @import
  "tailwindcss";`) and Once UI's tokens become Tailwind classes that follow the
  theme: `bg-surface`, `bg-brand-strong`, `text-neutral-weak`,
  `border-neutral-medium`, `rounded-m`, `shadow-l`, `font-heading`,
  `text-body-m`. `dark:` follows Once UI's `data-theme`. Tailwind's preflight
  sits under Once UI and its utilities over it, so a `className="ml-auto"` on a
  Once UI component still wins and no component changes a pixel. Also at
  `@once-ui-system/foundations/tailwind.css`.
- **Globe and 3D buildings on `Map`.** `projection="globe"` curves the world when zoomed
  out, and `buildings="3d"` raises buildings to their height from zoom 13, coloured from
  the neutral surface up to the brand colour and repainted when the theme changes. A
  controlled `viewport` that jumps to another city now flies there instead of gliding
  (instant with reduced motion).
- **`closeLabel` on `Drawer` and `Dialog`.** The close button's tooltip and accessible
  name, for a UI that isn't in English. Defaults to "Close".
- **An MCP server, `once-ui-mcp`.** It ships in the package and runs locally over
  stdio (`npx -y -p @once-ui-system/core once-ui-mcp`), answering from the
  installed version's `ai/` files. Its tools search components, return a
  component's import, props and gotchas, resolve types, serve task bundles and
  rules, and run the `once-ui-validate-ai-code` checks.
- **One import path per public component: `@once-ui-system/core/components/<Name>`.**
  Listed one by one for the modules the root re-exports, so unlike 2.x's
  `./components/*` wildcard no internal module is public. The codemod keeps these
  imports instead of moving them to the root.
  Next 16 builds with Turbopack, which ignores `optimizePackageImports`. As a result, a
  server component that imports `Button` from the package root shipped every client
  component. In a Next 16.2 static export of a page with a Button and four layout
  components, that was about 150 kB gzip of Once UI; with the subpath imports it was about
  26 kB. Root imports are unchanged.
- **`Mascot` turns into a cube while it works** (3.0.0-beta.1). `working="cube"` draws
  the mascot in 3D, and while `state` is `thinking` it becomes the 2 × 2 Once UI cube,
  scrambles and solves it with no face showing, shows the logo and softens back. `sides`
  colors the faces (`classic`, `"tints"` of `color`, `mono`, or a color per side), `face="flat"`
  paints the face on without light, and the gaps between pieces are hairline thin. Without
  WebGL or with reduced motion the flat mascot stays. It survives React strict mode's
  double effect, so it no longer falls back to the flat mascot in development.
- **Poke the `Mascot`** (3.0.0-beta.1, as in 2.6.0). A click or tap squashes it with a
  surprised face, flat or cube; `poke={false}` turns it off.
- **Kawaii moods for `Mascot`** (3.0.0-beta.1, as in 2.6.0). `love`, `excited`, `laughing`,
  `embarrassed`, `crying`, `angry` and `confused` draw an everyday mood plus effects: heart,
  star or laughing eyes, blush, sweat, tears, an anger mark, and hearts, sparkles or a
  question mark floating up. `effects` adds any of them to any mood (`effects={["blush"]}`)
  or turns them off (`effects={false}`). Flat and cube draw the same glyphs.
- **`@once-ui-system/foundations` is published** (3.0.0-beta.0 on `next`):
  the design tokens, utility CSS, SCSS sources and `tokens.json` for stacks
  without React. Core still inlines them, so a core app installs nothing new.
- **`vertical="baseline"`** on Flex, Row and Column, and **`"auto"` margins**
  (`marginLeft="auto"`, `marginX="auto"`, also in breakpoint objects), as classes.
- **`error`, `errorMessage` and `size`** on Checkbox, Switch, RadioButton and
  RadioGroup, as on Input: `aria-invalid`, a linked message, and a `Form size` that
  reaches them (C6).
- **`error`, `errorMessage` and `size`** on Slider, in both modes (C6): the fill and
  thumb turn danger, the thumb is `aria-invalid` and described by the message, and
  `size` (`xs` to `xl`, or the `Form`'s) sets the thumb and track.
- **Charts** (LineChart, BarChart, LineBarChart, PieChart): `xKey`; series `label`
  and `format`; `valueFormat` (`"compact"`, `"percent"`, `Intl.NumberFormatOptions`
  or a function) and `locale` for the numbers on the axis and in the tooltip;
  `stack` (`true` or `"percent"`) on LineChart and BarChart; BarChart
  `orientation="horizontal"`; the `CurveType` and `ValueFormat` types.
- **Chart summaries for screen readers**: each chart's plot is a `role="figure"`
  (its legend buttons and keyboard focus stay inside it), named
  by its title and a plain-language summary of its data in its `valueFormat` and
  `locale` ("Revenue and Cost, Jan to Dec. Revenue: highest 12,400 in Aug, lowest
  3,100 in Feb."; a pie: "Share by browser: Chrome 62%, Safari 21%."), with the data
  as a visually hidden table inside the card. `summary` replaces the generated text
  and `aria-label` the whole name. `ChartSummary` renders the table on its own.
- **`Sparkline`**: a tiny trend line, area or bar strip for stat tiles and table
  cells, in pure SVG (no recharts; it renders on the server and is on the root
  barrel as well as `/data`). `data` as numbers or rows with `valueKey`, `variant`,
  `color`, `width`/`height` (a number is px), `curve`, `showLast`, `min`/`max`, and a
  generated `aria-label` ("Trend from 120 to 340, high 360") in `valueFormat` and
  `locale`.
- **Input `reveal`** (default `true`): `type="password"` shows a show/hide toggle in the
  suffix, as PasswordInput did.
- **Table** has DataTable's API, plus `searchable` (with `searchPlaceholder`), row
  `actions`, `onRowClick`, `rowClassName`, `cellClassName`, a custom `loadingState`,
  `showFirstLast`, and rows given as arrays, read by column position.
- **Mode props on survivors** (F6): DatePicker and DateInput `range` (DatePicker
  `months`), Slider `range`, Kbd `keys`, Grid `masonry`, StatusIndicator `pulse` (with
  `tone`, `pulseSize`), TypeFx `mode="fade"` (with `state`), Setting `control`/`open`
  and `axes`, MegaMenu `collapseBelow` (with `onClose`).
- **`FlexLayoutProps`, `GridLayoutProps`, `FlexElementProps`, `FlexPropsOf<E>`,
  `PolymorphicProps<T, Own>`** for components built on the layout primitives.
- **`@once-ui-system/fx` and `@once-ui-system/blocks`** (F8, F10), packages of their
  own with core as a peer: the sixteen effects, and Banner, Book, LogoCloud,
  ScrollToTop, StylePanel and StyleOverlay. See Changed.
- **Page sections in `@once-ui-system/blocks`**: `HeroSection`, `FeaturesSection`,
  `AboutSection`, `StatsSection`, `TestimonialsSection`, `TeamSection`, `PricingSection`,
  `FaqSection`, `LogosSection`, `CtaSection` and `ContactSection`, each with two to four
  `layout`s and a content `width`, reading their props defensively (stored content from
  an editor or a model never throws, and never shows sample copy). `Sections` renders a
  stored list (`items={[{ type, props }]}`), passing unknown types to `renderCustom`;
  `resolveHref` rewrites every link for a base path or language prefix.
  `sectionSchemas` describes each one as plain JSON (fields, layouts, a sample) for an
  editor panel or an agent. Ported from Aveiro's sections, which Tavilio and the housing
  marketplace duplicate.
- **More page sections and layouts in blocks**, from Aveiro's site builder:
  `GallerySection` (`grid`, `mosaic`, `masonry`; every photo opens large), three
  hero layouts that open on the picture (`fullscreen`, `halves`, `editorial`, with
  the headline one size up where the words carry the screen), `CtaSection` `cover`
  (the call on a photo across the page) and `StatsSection` `strip` (figures in a
  ruled band). `heroLayoutGuide` and `sectionSchemas.hero.layoutGuide` say in one
  sentence when each hero layout suits, for a model picking one.
- **`fillWidth` on `DateInput`**, single and `range`: the field stretches to its
  container's width like the inputs around it, and the calendar panel keeps at least
  its own width. Before, the wrapper was always as wide as its content, so a date
  range in a form sat narrower than the fields below it.
- **`phone` and `mapPin` icons** in the built-in set.
- **CodeBlock `actions`**: controls of your own in the header, before copy.
- **`density`** in the theme (`once-ui.config` `style`, ThemeProvider, ThemeInit),
  written as `data-density` on `<html>`: `"compact"`, `"normal"` (the default) or
  `"spacious"`. Every Button, IconButton, ToggleButton, SegmentedControl, Tag,
  Switch, Checkbox, RadioButton, RadioGroup and Slider given no `size` (and, for a
  field, no `Form` size) takes s, m or l through CSS, so it works in server
  components and before any JS runs; a `size` always wins. Unless `scaling` is set,
  the density also picks it: 95, 100 or 105. StylePanel has a Density row beside
  Scaling, and the React Native preview takes `density` too. Input and the fields
  built on it join once their s size lands.
- **`--scaling`**, the theme's scaling as a factor (1, or 0.9 to 1.1 under
  `[data-scaling]`), which a number on a size, spacing or offset prop multiplies.
- **`Arrow` stays public**, with a docs page and an AI spec entry: the arrow that
  slides in while its `trigger` element is hovered, for a whole-card link or a hover
  card. It takes Flex's layout props (a number is on the token scale), `scale` and
  `color="onBackground" | "onSolid"`, and is hidden from assistive technology.
- **`TextProps` and `HeadingProps` carry `children` and the element's HTML attributes**,
  so a wrapper typed with them compiles (`(props: TextProps) => <Text {...props} />`,
  the Next MDX-components pattern). They keep 3.0's leaf set (no padding) and Text's
  `as`, typed by the element. `HeadingProps` is exported.
- **`PhotoViewer`.** A full-screen viewer for a set of photos: a photo grows out of the
  tile it opened from and closes back into it, swipe moves between photos (with resistance
  at the ends), swipe down closes, pinch, double-tap or double-click zooms and drag pans.
  Arrows and Escape work from the keyboard, focus returns to the tile, and reduced motion
  turns every animation into a short fade. `items` (`{ src, alt, title?, caption? }`),
  `index` / `defaultIndex` / `onIndexChange`, `onClose`, and an opt-in `deepLink` that keeps
  the photo in the URL so it can be shared and Back closes it. Images go through the Image
  adapter, and `Media` does not import it. 3.0 only.

### Removed

- **The `recharts` peer dependency** (and its `peerDependenciesMeta` entry). The
  charts no longer use it; uninstall it unless your own code does.
- **`Particle`**, the 2.0 alias of `ParticleFx`.
- **Dialog `hideClose`.** Use `showClose={false}`, the name `Drawer` uses.
- **CodeBlock's root `highlight`.** Set it on each entry of `codes`.
- **`ariaLabel`** on `IconButton`, `Spinner`, `Switch`, `Scrubber` and `StatusIndicator`.
  The native `aria-label` names the same element, with the same defaults.
- **`BaseBreakpointProps`**, unused since 2.0.
- **Dotted parts** (F11): `Sortable.Item` and `Sortable.Handle` are `SortableItem` and
  `SortableHandle`, and StylePanel's sections are `StylePanelRoot`, `StylePanelBrand`
  and so on, plain named exports. A dotted part fails from a server component; the
  codemod renames every use.
- **Internal exports** that reached the root barrel: `resetScrollLockState`,
  `resetAdapterWarning`, `warnIfFrameworkUnadapted`.
- **Exports that were parts of other components** (F7): `ServerFlex`, `ClientFlex`,
  `ServerGrid`, `ClientGrid`, `Cursor`, `ElementType`, `InteractiveDetails`, `Toaster`,
  `ArrowNavigation` (use the `useArrowNavigation` hook), with
  `useArrowNavigationContext` and `withArrowNavigation`. The modules stay inside the
  package; the codemod reports each import with what to use instead.
- **`DialogProvider`.** Stacked dialogs never read its state; a `stack` Dialog makes
  the one beneath it inert by itself. The codemod unwraps it.
- **CodeBlock `styleButton`** (F10): it rendered `StyleOverlay`, now in
  `@once-ui-system/blocks`, which core cannot import. Pass
  `actions={<StyleOverlay>…</StyleOverlay>}`; the codemod reports each one.
- **Internal helpers from the root barrel**: `dev`, `getLastOpenedDropdown`,
  `setLastOpenedDropdown`, `clearLastOpenedDropdown`, `MissingDependency`,
  `escapeHtml`, `safeScriptJson`, `sanitizeHref`.
- **Components that merged** (F1, F2, F4, F5, F6). The codemod rewrites each one; see
  [MIGRATING.md § 10](MIGRATING.md#10-components-that-merged).
  - `Modal` → `Dialog variant="sheet"`, with a `backdrop` slot on both variants.
  - `Swiper` → `Carousel mode="snap"`.
  - `ScrollContainer` → `Scroller` track mode (`draggable`, `infinite`, `markers`,
    `proximity`, `active`, `tile`); `AutoScroll` → `Scroller auto={{ speed, hover, reverse }}`.
  - `InfoTip` → `Tooltip content`; a Tooltip with no children renders the info icon.
  - `Hover` → `HoverCard placement="cover"`; `CursorCard` → `HoverCard placement="cursor"`
    (`cursorPlacement`, `delay`, `hideDelay`).
  - `DropdownWrapper` → `Dropdown`, whose menu is now the children; the 2.x bare
    `Dropdown` panel is internal. `ContextMenu` → `Dropdown openOn="contextmenu"`.
  - `EmojiPickerDropdown` → `EmojiPicker trigger`; `UserMenu` → `User dropdown`.
  - `DataTable` → `Table`, and 2.x `Table data={{ headers, rows }}` → `Table columns rows`
    (F6). Sorting cycles on the header and the "Sorted by" line is gone; paging is
    Pagination's with its per-page select; default loading is skeleton rows.
  - `DateRangePicker` → `DatePicker range` (`dual` → `months={2}`); `DateRangeInput`
    → `DateInput range`; `RangeSlider` → `Slider range`.
  - `PasswordInput` → `Input type="password"`, toggle kept. Every password Input now
    has the toggle; `reveal={false}` restores the plain field.
  - `KeyTip` → `Kbd keys label`; `MasonryGrid` → `Grid masonry`; `Pulse` →
    `StatusIndicator pulse`; `FadingLettersFx` → `TypeFx mode="fade"` (`text` →
    `words`, `animationState` → `state`, `messageIdx` → `delay`).
  - `SettingGroup` → `Setting control open`; `SettingAxes` → `Setting axes`.
  - `MobileMegaMenu` → `MegaMenu collapseBelow="always"`; `collapseBelow="m"` renders
    the bar and the accordion and switches with CSS.
- **`Badge` and `Chip`** (F3): both are `Tag` now. Badge is `<Tag variant="announce">`
  (`title` → `label`, `icon` → `prefixIcon`), Chip is a Tag with `selected`, `onClick` or
  `onRemove` (`iconButtonProps` → `removeButtonProps`). The codemod rewrites both; see
  [MIGRATING.md § 9](MIGRATING.md#9-badge-and-chip-are-tag).
- **Button and IconButton `variant="quaternary"`, `"danger"`, `"success"` and `"warning"`**
  and their icon-only `color`. `quaternary` is `ghost`; the rest are a `tone`.
- **The subset subpaths and deep imports** (B2): `@once-ui-system/core/components`,
  `/components/*`, `/contexts`, `/hooks`, `/icons`, `/types`, `/interfaces`, `/utils` and
  `/modules`. They re-exported parts of the root (two module identities for one
  context in a bundle that used both), and `/components/*` made internals such as
  `FormContext` and `StylePanelSections` public. Import from the root, `/media` or
  `/emoji`; the codemod's import pass (`scripts/codemod-3.0-imports.mjs`) moves them.
  See [MIGRATING.md § 12](MIGRATING.md#12-packaging-and-imports).
- **`main` and every `require` condition** (B2). They pointed at ESM files, so
  `require()` of them always threw. Each entry is now `{ types, default }`.
- **The `sass` peer, and the `.module.scss` sources in the tarball** (B5). The build
  has shipped compiled `.module.css` since 2.1 and no shipped file imports Sass; the
  sources and `dist/styles/breakpoints.scss` only served the workspace's watch build,
  which now runs the CSS compile itself (`pnpm dev`). `sideEffects` is `["*.css"]`.

### Performance

- **Root imports ship only what a page uses under Turbopack.** The build now
  rewrites every `export * from` in the emitted JavaScript as the list of
  names it carries (`scripts/flatten-barrels.mjs`, after `tsc`). Turbopack
  (Next 16's default build) shipped every client component, with its CSS,
  to any page whose server component imported one component from the root;
  with named re-exports it ships the ones imported. A Next 16 page with a
  `Button` and a `Column`: component CSS 108 KB to 11 KB, page JavaScript
  861 KB to 678 KB. The Stack landing page on 2.8 with the same rewrite: JS
  451 KB to 357 KB. Every entry point exports exactly the same names (checked
  by bundling each before and after); the `.d.ts` files and the sources keep
  their star exports. Per-component paths (`/components/Button`) still work;
  they are no longer needed for this.

### Changed

- **Agent guidance: a product's landing page starts from its world.** The
  marketing-hero bundle now opens with a "find the world first" step (recipes.md
  #9): a direction card, three worlds with the name pun and the house default
  (charcoal, one orange, a Fraunces headline, a tilted card) dropped, a first
  screen that shows the product's work, and the swap test. The template hero
  (text-effect headline, CTA pair, logo cloud, glow) is one option, no longer
  the default. Hex is allowed in seeds and in a hero scene's artwork, in named
  classes in one scoped sheet, and that scene is outside the one-ambient-layer
  budget. Two new gotchas: a display face reaches `Heading` only through
  `--font-heading` (never `heading: "var(--font-heading)"`), and `StyleScope`
  paints no background, so a light paper card needs `background="page"`. The
  validator no longer flags a `StyleScope` config's hex seeds when a `style`
  value earlier in the file is cast (`{ "--i": i } as CSSProperties`), nor a
  `Mascot`'s `color`.
- **Agent guidance: system parts for brand, alerts and charts, and one
  surface level.** Agents now reach for `Logo` (with `text` and `monogram`)
  instead of an icon beside text, `Feedback` instead of hand-built alert boxes,
  and the `data` charts instead of hand-drawn SVG, and keep one raised surface
  for content instead of grey cards on grey.
  Work apps set `density: "compact"` and `border: "conservative"`, key
  numbers are one divided strip, a screen has one primary action, and a
  chart's `height` is a string with a `brand-strong` series.
- **Agent guidance for apps that look designed, not stock.** From the
  real-world bench: AGENTS.md and the rules now set the theme first (brand,
  neutral, `solid: "color"`, a heading font), keep same-shaped records on one
  surface with divided rows, make critical states louder than status, and set
  a `body-default-s` floor for app text. `ai/layouts.md` gains a phone header,
  a plan/map canvas that fits any width, and a selection pattern; a new
  `field.errorTiming` gotcha keeps field errors until blur or submit.
- **Alpha tokens in light mode are as visible as in dark.** `--*-alpha-weak`,
  `-medium` and `-strong` came from step 600 in both themes, a light mid-tone
  that stands out on a dark page but barely shows on a light one (strong:
  2.4:1 against the page in dark, 1.6:1 in light). Light now mixes them from
  step 400 for neutral and info and step 500 for brand, accent and the status
  colours, at the same 15, 30 and 50%, so hairlines, hovers, tracks and
  tinted fills in light read about as strongly as in dark. Names and dark
  values are unchanged. The `--scheme-*-600-15/30/50` variables stay, now only
  read by dark; custom schemes need nothing new. The token export writes these
  as `"{function-neutral-400}/0.15"`, which `@once-ui-system/native` resolves.

- **CelebrationFx and WeatherFx follow the state contract**: `active` / `defaultActive`
  / `onActiveChange`, controlled only when `active` is set, with any `trigger`;
  `trigger="manual"` is gone. `duration` ending, hover and click report through
  `onActiveChange`. CelebrationFx ends after 3000 ms by default (it ran until unmount);
  `duration={0}` keeps it going. The codemod removes `trigger="manual"` and reports
  celebrations with no `duration`.
- **CelebrationFx and WeatherFx redrawn**: confetti fires from two cannons and tumbles
  like paper, fireworks rise on a trail and burst into glowing sparks with a flash,
  rain, snow and leaves fall in depth (near ones larger, faster and stronger), leaves
  blend two colours by default, and lightning gets a bright core. On a light page the
  glows stay flat instead of adding light. Motion is time-based (the same pace on 60
  and 120 Hz screens), the canvas follows the device pixel ratio (to 2x, was always
  2x) and its container's size, the loop sleeps once everything has settled or while
  off screen, and colours take every form the other colour props do (`brand-weak`,
  `--x`, `#fff`) and follow theme changes. Under reduced motion they show a still
  frame instead of nothing (lightning shows nothing).

- **2.x through 2.6 and main's unreleased fixes are in 3.0** (merged before the freeze):
  `Nav` icon rail, `Logo` monogram, `Mask` feather, `emphasis` on Flex and Grid,
  `LogoLoader`, stacked chat messages and image thumbnails, mesh, link and dismiss on
  blocks' `Banner`, tinted danger `Option`s, and the leading-field focus fix on `Dropdown`.
- **`Tag variant="announce"` is a compact pill with a beam.** 2.x's Badge redesign: 28px
  tall at m, `label-default-s` on the surface colour with a hairline neutral border, the
  icon in brand, and `effect` is a short brand-to-accent beam round the edge (one steady
  pace, hover included, so it never jumps; still under reduced motion) instead of the sweeping shine.
- **`Timeline` is drawn in hairlines.** Each step is a hairline node on a 1px rail, and a
  reached step's tone is a vivid dot inside it (the Tag's dot), not a filled disc. A marker
  sits in the node in the tone's ink. The current step (`brand`) has a soft halo, and steps
  not reached yet are empty nodes on a dashed rail with a muted label. The node centres on
  the label's first line, and there are no colour gradients between steps any more.

- **Spacing, offset and grid-column classes are spelled out** (MIGRATING.md §
  14). `p-16` is `padding-16`, `mt-8` `margin-top-8`, `top-16`
  `offset-top-16`, `columns-2` `grid-columns-2`, at every breakpoint. Props are
  unchanged. Tailwind CSS uses the short names with another scale, and its
  rule would land on Once UI's elements in an app that has both. The codemod
  rewrites hand-written classes.
- **Every stylesheet names the layer order `properties, theme, base, once-ui,
  components, utilities`.** A cascade layer keeps the place where its name
  first appears, so whichever file loads first, Tailwind's preflight stays
  under Once UI and Tailwind's utilities over it. Without Tailwind the other
  layers are empty.
- **Charts draw their own SVG; recharts is gone.** LineChart, BarChart,
  LineBarChart and PieChart render with Once UI's own renderer (scales, stacks,
  d3's curves, ticks and bar slots as recharts placed them), so the chart is in
  the server HTML: no lazy chunk, no wait for `document.fonts.ready`, no
  `MissingDependency` fallback. The plot sizes itself to its container with a
  ResizeObserver, drawing at 640 × 320 until it is measured. The props are
  unchanged. New in the browser: the arrow keys (and Home, End, Escape) move
  the tooltip through the points, the tooltip glides from point to point
  instead of jumping, a legend entry is a button that hides or shows its
  series (or slice), and the entry animations and the glide follow
  `prefers-reduced-motion`. The four charts' own code is 13.1 KB gzipped
  (minified, React external), where recharts alone was 126 KB. A PieChart's
  legend now lists slices in data order in their own colours (it sorted them
  by name and coloured them by position), LineBarChart's legend names the line
  first, and a top-left legend is offset past the y axis with `left` instead
  of a `calc()` jsdom cannot compute.
- **`Meta.generate` names every page's canonical URL**, `baseURL` plus `path`,
  where 2.x wrote one only alongside language alternates. `canonical: false` leaves it
  out. Call it in pages, not layouts: Next passes a layout's canonical down to every
  page without metadata of its own. `once-ui-validate-ai-code` flags `Meta.generate`
  in a layout (rule `Meta.layout`). A `baseURL` without a scheme now gives an absolute
  `og:url` (`https://site.com/`, was `site.com/`).
- **Once UI's CSS is in a cascade layer, `once-ui`**, in core, fx, blocks and
  foundations. An app's unlayered CSS and Tailwind utilities now override Once UI
  without `!important`; Once UI's own rules still meet by specificity and order inside
  the layer. See MIGRATING.md for the two cases that behave differently.
- **Chart `date.onChange` is `date.onRangeChange`** (C8), on the 3.0 rule that
  `onChange` only names the native DOM event. The codemod renames it in an inline
  `date` object. Chart tooltips and axes write numbers through `valueFormat` in
  `locale` when either is set; without them they draw as 2.x did. With no
  `series`, the x column is no longer drawn as a series, and `label` never is.
- **Three more props follow the 3.0 naming rules** (3.0.0-beta.2). Table's
  selection handler is `onSelectedChange`, beside `selected` and `defaultSelected`
  (it was `onSelectionChange`, as on 2.x's DataTable). CodeBlock `isCollapsible`
  is `collapsible`. MediaUpload `initialPreviewImage` is `defaultPreviewImage`.
  The codemod renames all three. Chart `Legend` takes `hidden` / `defaultHidden` /
  `onHiddenChange(hidden)` in place of beta.1's `onToggle(index)`. From 2.x's
  latest additions: LogoLoader takes `tone` and `aria-label` (not `color` and
  `ariaLabel`), MapPin and MapCircle take `tone` (the type is `MapTone`), and the
  Map parts take `ref` as a prop like every other component. DatePicker's
  `currentMonth`, `currentYear` and `onMonthChange(increment)` leave its public
  props: they were the range picker's wiring, not a value contract, and the
  codemod reports each use. The codemod also reports, from the nearest
  `package.json`, React below 19 and a `recharts` dependency left from 2.x.
- **Fixes from the first real-app migration** (3.0.0-beta.2). Button and
  IconButton type `onClick`'s event as `MouseEvent<HTMLElement>`, so an inline
  handler compiles under strict. `type="reset"` and a `form` attribute render a
  real `<button>`, and a typeless Button inside a `<form>` warns in development
  that it will not submit. A field's own `<input>` and `<textarea>` state their
  outline, shadow, margin and min/max height, so an app's `input:focus` ring no
  longer draws inside it. MIGRATING § 12 says where to declare `@layer` order
  in a Vite app.
- **Toast loads with the first toast** (3.0.0-beta.2). `ToastProvider` keeps its
  polite live region in the page from the start, so screen readers still announce
  the first toast, and fetches the `Toast` component only when one is shown.
- **Real ESM** (B3): `"type": "module"`, and every relative import in `dist` names its
  file (`./Button.js`, `../data/emoji-data.json` with `{ type: "json" }`), built with
  `module`/`moduleResolution: NodeNext` as `packages/cli` is. Plain Node resolves the
  package, and publint and arethetypeswrong (`esm-only`) pass; the component entries
  still import their CSS modules, which takes a bundler or a CSS loader, while
  `/config`, `/server` and `/next` (with `next` installed) load in plain Node, also
  through `require()` on Node 22.12+.
  The CLIs are `scripts/init-agent.cjs` and `scripts/validate-ai-code.cjs` (the bin
  names are unchanged), and the build scripts are `.cjs` too.
- **The effects are `@once-ui-system/fx`** (F8): `BlobFx`, `CelebrationFx`,
  `CountdownFx`, `CountFx`, `Effect`, `FlipFx`, `GlitchFx`, `HoloFx`, `LetterFx`,
  `MatrixFx`, `ParticleFx`, `RevealFx`, `ShineFx`, `TiltFx`, `TypeFx` and `WeatherFx`,
  with their props types. **`Banner`, `Book`, `LogoCloud`, `ScrollToTop`, `StylePanel`
  (with `useStylePanel` and its types) and `StyleOverlay` are `@once-ui-system/blocks`**
  (F10). Core's root no longer exports them, with no alias; install the packages and
  import from them (the codemod's import pass moves the imports and names the packages
  to add). Core imports none of them: ProgressBar, RadialGauge, DataTooltip, Carousel,
  DatePicker and Table use internal parts, and CodeBlock's `styleButton` is gone (see
  Removed). The harness documents both packages, each component with its package as
  `importFrom` and a manifest `imports` row that says `install`. Book links through
  `SmartLink` (`unstyled`), so a linked cover gets SmartLink's focus ring. The docs
  blocks (`apps/docs/src/blocks`) stay in the docs app for now.
- **`EmojiPicker` is on `@once-ui-system/core/emoji`** (F9), so its emoji data (272 KB
  of JSON) is out of the root graph. **`MediaAudioPlayer`, `MediaVideoPlayer`,
  `Scrubber` and `CompareImage` are on `@once-ui-system/core/media`**, beside
  `MediaUpload`, instead of the root or `/components/<Name>`. The harness's
  `importFrom`, manifest `imports` and rules say so.
- **A smaller tarball** (B6): no second copy of `ai/`, `agent/` and the CLI scripts in
  `dist/`, no `dist/test` helpers, no source or declaration maps (they pointed at the
  `src/` the package does not ship), and no `ai/catalog.seed.json` or
  `ai/eval-tasks.md` (generator input). `npm pack`: 1604 files, 1.05 MB packed and
  6.46 MB unpacked before; 817 files, 0.71 MB and 3.75 MB after.
- **`as` is typed by the element** on Flex, Row, Column, Grid and VisuallyHidden (G1):
  `<Row as="a" href>`, `<Column as="form" onSubmit>` and `<Column as="ul" ref>` type
  their attributes and ref. Other components no longer accept an untyped `as`
  inherited from `DisplayProps`; wrap them. `React.ComponentProps<typeof Text>` (and
  Heading) is no longer `any`.
- **Lists and buttons reset** (G4): `as="ul"`/`"ol"` renders without bullets or
  indent, `as="button"` without browser chrome and with `type="button"` by default.
  `List` keeps its markers.
- **Charts are generic over the row type** (G3): `data: T[]`, `series.key: keyof T`.
  `DateRange`'s fields are optional.
- **Prop aliases collapsed** (G5): `dark`/`light` are `showIn`; `textSize`,
  `textWeight` and `textType` are `textVariant`; Text/Heading `size` is `textVariant`,
  and `weight` now swaps a `textVariant`'s weight instead of being ignored beside it.
- **Leaf components take a small prop set** (G2): Button, IconButton, ToggleButton, the
  fields, Switch, Checkbox, RadioButton, Text, Heading, Icon, Avatar, Spinner,
  StatusIndicator, Kbd, InlineCode, ProgressBar, Logo, SmartLink and NavIcon take
  `LeafProps` (margins, `flex`, `fillWidth`, `position` and offsets, `className`,
  `style`) and their own props. Padding, background, border, radius, sizes, `hide` and
  breakpoints are type errors on them; put them on a Row or Column around the leaf. The
  codemod wraps where that renders the same and reports the rest. `TextBreakpointProps`,
  `ButtonBreakpointProps` and `InputBreakpointProps` are removed.

- **`tone` is the semantic palette and `variant` is appearance only** (E1, E2):
  `brand | accent | neutral | info | success | warning | danger`. It replaces Button and
  IconButton's tone variants, Feedback and Toast `variant` (and `addToast({ variant })`),
  Tag and Pulse `scheme`, Timeline items' `state`, Scrubber tracks' `scheme`, Table
  actions' `variant="danger"`, and the gauges' named `hue` (a hue pair is `hueRange`).
  StatusIndicator and Avatar `statusIndicator` take the palette hue as `scheme` (was
  `color`). See [MIGRATING.md § 8](MIGRATING.md#8-tone-and-variant).
- **Text, Heading and everything built on them take `textVariant`** (E2) for the type
  style: Text, Heading, ListItem, CountFx, ShineFx, TypeFx and FadingLettersFx `variant`.
- **One colour resolver** (E3): Background, ParticleFx, the charts and the gauges read a
  colour the same way: a token (`brand-weak`), a data hue, a `--custom-property` or any
  raw CSS colour. `#fff` and `brand-weak` used to be dropped in some of them.
- **Sizes run `xs` to `xl`** (E4) on Tag, StatusIndicator, Pulse, Accordion and Pagination.
- **Tag `selected` defaults to false** (core#198). 2.x's Chip defaulted to true, so a
  Chip with no `selected` was drawn and announced as pressed.
- **Dialog and Drawer share one overlay core.** Escape closes only the innermost open
  overlay, focus returns as an overlay starts closing (Dialog waited for its 300ms
  exit), the panel's Tab containment is FocusTrap's, and the dialog is described by
  its `description` (`aria-describedby`). The sheet variant takes `description` and
  `footer` like the centred one.
- **An uncontrolled `EmojiPicker trigger` closes on a pick**; 2.x's
  `EmojiPickerDropdown` closed only when controlled.
- **React 19 is the floor** for `react` and `react-dom`.
- **`ref` is an ordinary prop** (B7): no component uses `forwardRef` or `React.FC` any
  more. Each takes `ref` beside its other props, typed by the element it reaches, so
  `ref`, `ComponentProps<typeof X>["ref"]` and `ComponentRef<typeof X>` are what they
  were in 2.x. The components are plain functions now, not `forwardRef` objects.
- **Fields and pickers report their value through `onValueChange`.** NumberInput,
  ColorInput, TagInput, DateInput, DateRangeInput, DatePicker and DateRangePicker
  `onChange(value)` and Select `onSelect(value)` become `onValueChange(value)`, same
  signature (the codemod renames them). `onChange` is now the native event, forwarded
  to the real input on NumberInput, ColorInput, TagInput's text field and DateInput.
- **Input, Textarea and PasswordInput take `onValueChange(value: string)`**, and
  `validate` and the character count work on an uncontrolled field.
- **`defaultValue` on every field and picker**: NumberInput, ColorInput, DateInput,
  DateRangeInput, Select, DatePicker, DateRangePicker and OTPInput. DatePicker's
  `defaultDate`, which was never read, is renamed `defaultValue` and works.
- **`open` / `defaultOpen` / `onOpenChange`** on Select, DateInput and DateRangeInput.
- **OTPInput takes `value` / `defaultValue` / `onValueChange(code)`**, and its div
  props and `className` go on the root instead of every digit field.
- **A cleared `value` clears DateInput**; it used to keep showing the last date.
- **Checkbox, RadioButton and Switch report through `onCheckedChange(checked)`**
  (was `onToggle`, same signature), and their native input props (`onChange`,
  `onBlur`, `name`, `required`, …) now land on the real `<input>`, which every
  change goes through, so form libraries' `register()` works. They used to be
  spread onto the label and dropped.
- **Controls report their value through `onValueChange`.** RadioGroup,
  SegmentedControl, Tabs, Slider, RangeSlider, ThemeSwitcher and StylePanel
  `onChange`, and Scrubber `onChange`, become `onValueChange`; Scrubber `onSelect`
  becomes `onSelectedChange`; Pagination `onChange` becomes `onPageChange`. Same
  signatures (the codemod renames them). Slider's `onChange` is now the range
  input's native event, and it adds `onValueCommit`. StylePanel is controlled by
  `value` alone.
- **Accordion and NavGroup take `open` / `defaultOpen` / `onOpenChange(open)`**
  (was `onToggle()`, no argument). An Accordion is controlled whenever `open` is
  set, which fixes AccordionGroup `autoCollapse={false}` items that could never
  open; AccordionGroup items take `defaultOpen`. The codemod renames and reports
  each use.
- **Kbar takes `open` / `defaultOpen` / `onOpenChange`**, and `inputSize` is `size`
  on Kbar and KbarContent.
- **RevealFx and Carousel `revealedByDefault` is `defaultRevealed`.**
- **SegmentedControl** takes a group `disabled`, its handler is optional, and a
  controlled one stays on `value` until the parent changes it.
- **`generateMetadata` is `createMetadata`** (G6): the old name is Next's route-segment
  convention, so re-exporting it from a page made Next call it. `Meta.generate` is
  unchanged; the codemod renames the import and every call.
- **ProgressBar, RadialGauge, DataTooltip, Carousel, DatePicker and Table no longer use
  `CountFx`, `RevealFx` or `ShineFx`** (F8 prerequisite): internal count-up, reveal and
  shine parts look and time the same, so the effects can move to `@once-ui-system/fx`.
- **A number is on the token scale on every size, spacing and offset prop** (D2):
  `width`, `height` and their min/max, `minColumnWidth`, `padding*`, `margin*`, `gap`,
  `top`/`right`/`bottom`/`left`, `translateX`/`Y`, `blur` and `backdropBlur` on Flex,
  Grid, Text, Heading and everything built on them, in breakpoint objects too. `n`
  renders as the token `"n"` does: 16 = `"16"` = 1rem, scaled by `data-scaling`
  (a step of the scale is written as its `var(--static-space-n)`; any other number
  as `var(--ou-n-<n>)`, which the same element declares as
  `calc(n/16 rem * var(--scaling, 1))`, so the length itself is never math holding a
  `var()`: jsdom's `getComputedStyle` throws on that, and with it every role query in
  an app's jsdom tests). At the default root size and scaling a
  number is that many px. They were 16× that in 2.x, so `maxWidth={40}` was 640px
  and is 2.5rem now; the codemod writes `maxWidth="40rem"`, which renders exactly as
  before. Tokens stay strings (`"16"` is the spacing step); write `"40px"` for a
  length that must not scale. A breakpoint's `padding`/`margin` is written as the
  four sides. Border widths stay px.
- **Any CSS length string works**: `CSSUnit` and the size parsers accept px, rem, em,
  ch, %, vh/vw/dvh/svh/lvh and their widths, vmin/vmax, cqw/cqh, and `calc()`, `min()`,
  `max()`, `clamp()` and `var()`. `width="320px"` and `maxWidth="40rem"` were type
  errors that rendered no width at all; spacing (`padding="1.5rem"`) takes them too.
- **One unit per kind on the outliers** (D3): Avatar `size`, Media `height`, Carousel
  `thumbnail.height`, Animation `slideUp`/`Down`/`Left`/`Right`, DropdownWrapper and
  ContextMenu `minWidth`/`maxWidth`, Setting `controlWidth`, SettingAxes `axisWidth`,
  CodeBlock `codeHeight` and Fade `blur` read a number on the token scale (was rem)
  and also take a CSS length; so do Dialog `minHeight`, Animation `blur`, AutoScroll
  `scrollGap`, StatusIndicator `pulseSize`, DataThemeProvider `height` and RevealFx
  `translateY`. Mask `x`/`y` (was a percentage) and `radius` (was vh) and Background
  `gradient.x`/`y` (a percentage) and `gradient.width`/`height` (a quarter-percent of
  the gradient layer) read a number on the token scale; percentages are strings, of
  the element (`x="50%"`, `width: "100%"`, the default). Device pixels stay px:
  `borderWidth`, Background `lines.thickness`, Media and Carousel `sizes`,
  InfiniteScroll `threshold`, MatrixFx `size`/`spacing`, and LinearGauge and
  RadialGauge `width`/`height` (the drawing's own units).
- **Durations, delays and intervals are milliseconds everywhere** (D4): CelebrationFx
  and WeatherFx `duration`, MatrixFx `bulge.duration` and FlipFx `autoFlipInterval`
  were seconds. The codemod multiplies literals by 1000.
- **`speed` is only a multiplier** (D5), `1` being the designed pace, with
  `"slow"`/`"medium"`/`"fast"` = 0.5/1/2 on every effect that takes it (MatrixFx,
  WeatherFx, CelebrationFx, ParticleFx, Effect, AutoScroll, GlitchFx, LetterFx). Where
  it was a length of time it is renamed: RevealFx `speed` (ms, or `"fast"` 1000,
  `"medium"` 2000, `"slow"` 3000), ShineFx and CountFx `speed` become `duration` (ms),
  and TypeFx `speed` (ms per character) becomes `charDuration`. ParticleFx's default
  is now `1` for the same drift as 2.x's `0.3`. AutoScroll, GlitchFx and LetterFx take
  a number too; GlitchFx `speed` now takes effect (its classes never reached the
  animated layers), and the shared scale moves GlitchFx `"slow"` to a 5s cycle (was
  3.5s) and `"fast"` to 1.25s (was 1.5s), and LetterFx `"fast"` to 15ms steps (was 10ms).

- **`@once-ui-system/fx` and `@once-ui-system/blocks` peer on core `^3.0.0-0`**
  (was `workspace:*`, which npm cannot read from a packed tarball), so a 3.0
  prerelease of core satisfies them and a 2.x core does not.
- **Codemod**, from a trial migration of two 2.x apps: Spinner's layout props move to
  the `<Row center>` its root was; an Icon's `solid` joins its box, and a box outside
  a layout parent is `<Row as="span" inline fit>`; Card, Mask and Fade count as layout
  parents; padding on Text and Heading in running text, and on ListItem, CountFx,
  ShineFx and TypeFx, becomes the token's inline style; leaf `zIndex`/`opacity`
  literals and InlineCode `textVariant` become classes, and Kbd `fit` goes; ParticleFx
  `speed` literals are divided by 0.3; Accordion `open` without a handler becomes
  `defaultOpen`; `<core.X>` through a namespace gets the same renames, merges and
  package moves as `<X>`; ScrollContainer's `{...TILE}` const spread becomes `tile`;
  `const dataStyle` and Mask `radius="50"` are converted; Text `size` becomes the
  class 2.x wrote. It now reports numbers on components imported through `@/` or `~/`,
  same-file number consts used as sizes, a core namespace used as a component
  registry, and merged names left as component-map keys; no longer reports comments
  and JSX text as uses of an old name; and keeps multi-line imports and a closing tag
  on its own line as written.

- **Codemod, round 5**, from the satellite upgrades: 2.x JSX inside JSON strings
  (generator anchors, templates) is rewritten when it is a byte-exact copy of source
  the run migrated, and reported otherwise; `ElementType` becomes a `<button
  type="button">`, an `<a target="_blank">` or a `Flex` where its props say which,
  and is reported with the snippet otherwise; a project's own `dev` logger takes
  over core's removed `dev` import; a hide-only leaf in a fragment is wrapped in
  `<Row hide>`; an fx/blocks/media/emoji spread of a core namespace gets its four
  namespaces; ParticleFx `speed={expr}` is divided by 0.3; table columns and
  CodeBlock highlights keep one entry per line. It now reports Text `size` passed
  through an app's own wrapper, a bare Feedback `icon`, Accordion `open={expr}`,
  `{ startDate: Date; endDate: Date }` handler annotations, generated prop strings,
  and Kbd padding strings 2.x dropped as a dead class; it names each file that
  imports a package it asks you to add, and ends with a formatter note. Names an
  app declares itself (an own `Badge`) and literal-typed values that need nothing
  are no longer reported.
- **Skeleton's lengths are lengths**: `width`, `height`, `minHeight` and
  `maxHeight` take a number, a static spacing token or a CSS length; `width="m"`
  is a type error (in 2.x it was a percentage step). `minWidth` and `maxWidth`
  take Flex's values, container sizes included: `<Skeleton maxWidth="l">` type-checks
  and renders `.max-width-l` as on Flex. `<Skeleton width={12} height={2.5}>` reads as
  `"12"` and `"2.5"` on the token scale; the codemod writes the 2.x numbers as rem.
- **Nav follows the theme's `density`** when given none; its own `density` wins.
- **The light theme's weak text reaches 4.5:1 on sand and slate**: step 500 of each
  is a hair darker (sand `#78766f`, slate `#747582`).
- **AI harness**: `ai/components` holds a slice for each spec component and no
  other (29 slices for removed 2.x components are gone, and the generator prunes
  them); bundles list neighbouring props of one type on one line.

### Fixed

- A Tag, a Timeline dot, an Input and a RichTextEditor in a dark scope on a light page take the dark look. Their light-only rules matched any light ancestor, and `<html>` always carries the app's theme, so a dark StyleScope's unselected Tag toggles went white with near-white text. They now follow the element's nearest theme, as the brand solids do since rc.0.
- 3.0 codemod: a shorthand `variant` before a space and the closing brace (`addToast({ message, variant })`) became `vtone: variant`; it is `tone: variant`. Arithmetic on the config's `dataStyle.height`, now a "24rem" string, is rewritten to `parseFloat(dataStyle.height)` (it concatenated to "24rem4"), and a template that would add a second unit is reported. A Select's 1.x-style `height` is dropped like an Input's, since 2.x passed it to the native input, where it did nothing.
- 3.0 codemod: run on a repository root, it rewrote sub-packages that are not on Once UI core (a native app's Toast `variant`) or pin another major of it (a tool still on 2.x). A nested package whose package.json does not depend on `@once-ui-system/core`, or pins a different major than the package the codemod runs in, is now skipped and listed; `--all-packages` walks them too.
- In the rounded border style, a dropdown's highlighted first and last options nest in the panel's corners. The panel took radius l (28px) while a one-line option can round to only 17px, so a gap opened towards the curve; a panel with radius l now rounds to at most 22px, and options follow it. A panel given another radius keeps it.
- A dropdown on a field with a description or error message opens from the field itself and covers the helper text, instead of opening below it. Select, Combobox and every other trigger with a field box (`data-surface="field"`) anchor to that box.
- A section in another theme takes the brand solids of its own theme. A dark `StyleScope` with `solid: "contrast"` on a light page kept light's black primary buttons, because the page's `[data-theme="light"] [data-solid]` rules matched the scope as strongly as its own and came later. The brand solids now follow the nearest `data-theme` and the nearest `data-solid` (three levels deep, `invert` included), and a section without a `data-solid` of its own takes the page's in its own theme.
- Charts read and write dates the same way on the server and in the browser, so a page no longer throws a hydration error (React #418) for readers outside UTC. A date-only string (`"2025-01-01"`) is midnight UTC, as `new Date("2025-01-01")` reads it, so a `date.start` and rows written either way line up: in Budapest the January row was dropped from a range starting on 1 January. A calendar day is written as that day in every time zone, so `new Date("1980-01-01")` no longer reads as 1979 west of Greenwich; dates with a time still show in the reader's time zone.
- `Skeleton` keeps a `radius` you pass. The shape's default was set after the
  props were spread, so a `block` dropped any radius it was given; a `line` or
  `circle` can now take a radius other than `full` too.
- A row keeps its hover look while a menu opened from it is open. The
  `DropdownWrapper` trigger now carries `data-state="open" | "closed"`, and
  `Accordion` headers, `Table` rows (hoverable and clickable) and `Card` stay lit
  while a dropdown inside them is open, so moving the pointer into the menu no
  longer makes the row it belongs to go dark. Rows of your own can do the same
  with `:has(.dropdown-trigger[data-state="open"])`.
- `MegaMenu` on a translucent surface keeps its frosted glass through the
  opening animation. The panel used to fade on the box that clips it, which made
  that box the blur's backdrop root, so the panel looked clear while it opened
  and turned frosted when the animation ended. Now the box only slides and the
  surface itself fades.
- A labelled `Flex` (`Row`, `Column`, …) with no `role` of its own renders
  `role="group"`. ARIA does not allow `aria-label` on a plain `div` or `span`
  (axe `aria-prohibited-attr`), and Lighthouse flagged it on several sites.
- `MatrixFx` stops its animation loop while offscreen instead of waking every
  frame to skip drawing, and resumes when it scrolls back into view.
- Dashboards spent their loading time recalculating styles. `Skeleton` pulsed
  `background-color`, which only the main thread can animate, so every skeleton
  cost a style recalc every frame; it now pulses `opacity` on the compositor,
  with 40 pulses per animation iteration (React's root `animationiteration`
  listener made Chromium tick animations around every boundary), and `Table`
  animates its skeleton rows rather than each cell. `Flex` skips its breakpoint
  pass when it has no breakpoint object and no longer writes its unset inline
  styles as `""` on mount. Charts measure their plot and legend with a
  ResizeObserver instead of forcing a layout from a layout effect, and keep
  their size while they load. On a dashboard Overview at 4x CPU: style recalc
  while loading 2,718 to 255 ms, range-switch INP 376 to 296 ms
  (`benchmarks/dashboard-overview`).
- The body keeps no browser margin: `body { margin: 0 }`, layered, for an app
  whose body is not a Once UI `Column`.
- **From 2.x main, carried into 3.0:** `SegmentedControl`'s rail takes its options'
  radius plus its 4px padding (`s-4`, `m-4`, `l-4`) instead of a fixed `l`; a
  Dropdown's panel clips its content to its rounded corners; `DatePicker` shows its
  calendar and time panel without a second reveal and swaps them at once; the
  `VoiceVisualizer` orb's swirl stays round on iOS Safari; a Select's highlight
  follows the pointer only when it moves, so the arrow keys no longer lose it.
- **`color: "brand"` paints a chart in the brand.** A bare `brand` or
  `accent` on a series, slice, sparkline or gauge was `var(--data-brand)`,
  which no theme defines, so it drew nothing; and `brand-strong`, the usual
  workaround, is the brand's text colour: white in dark, black in light. In a
  chart, `brand` and `accent` are now the theme's colours at the palette's
  step (`var(--function-brand-400)`), matching the data hues in both themes.
- **A chart whose request failed says so.** With `error` set and `data`
  empty, as `data={data ?? []}` leaves it when a fetch fails, a chart showed
  its empty message ("No data available for the selected period") instead of
  `errorState`. `ChartStatus` now puts an error before empty: loading, then
  error, then empty.
- **`MediaVideoPlayer` shows a focus ring.** The player is a tab stop of its own
  (Space plays, the arrows seek) but drew no outline, so keyboard focus on it
  was invisible. It now draws the brand focus ring, inset.
- **A ghost Input or Textarea gets no border on focus.** Focus gave it the
  same darker border as a default field, so a ghost field inside a frame (a
  chat composer, a toolbar search) showed a second box inset in that frame.
  The frame now shows focus with `:focus-within`, or the field sets
  `focusRing`.
- **Mascot `working="cube"` accepts `color="var(--token)"`.** The colour
  was painted through a canvas, which can't read custom properties, so the
  cube came out black. A `var()` is now looked up on the element first,
  falling back to its own fallback value.
- **SegmentedControl's selected pill keeps its corners.** The pill copied its
  corners from the selected option's computed style once, at mount, before
  ThemeProvider had set the theme, so it could stay square. It now takes them
  from the radius token in CSS. `compact` no longer joins outlined segments
  with square inner corners: it is the same bordered track with a sliding
  pill, 2px in from the border instead of 4px.
- **Avatar initials are sized from the circle and centred.** They were body
  text that filled the `m` circle and sat high in it, light grey on white.
  They now take two fifths of the circle at every size (custom sizes too), in
  medium weight on a soft neutral fill, trimmed to the cap height so they sit
  in the middle.
  They never go under 9px, so `s` stays legible at compact density.
- **Agent bundles no longer say `Text` takes padding.** A stale gotcha told
  agents that `Text` and `Heading` take padding, which is a type error in 3.0.
  It now says to put padding on a `<Column>` around them, matching the
  validator's `layout.leafProps` hint.
- **A long `NavItem` label ends in an ellipsis.** In a narrow Nav the label ran
  out of the row with no ellipsis, because the rows around it kept their
  content's width. NavItem now truncates by default (`truncate={false}` keeps the
  old overflow), and `ToggleButton`'s `truncate` prop, which did nothing, ends a
  long text label in an ellipsis.
- A selected `ToggleButton` keeps its fill on hover and deepens it, instead
  of dropping to the idle-hover grey and looking deselected (`subtle` went
  near invisible in dark).
- CelebrationFx: switching `type` mid-flight threw; fireworks were never cleaned up
  while emitting (the list grew about three shells a second for as long as the page
  stayed open); the hover, click and manual triggers dropped a wave of confetti at
  mount; click bursts were never removed; a parent `onClick`, `onMouseEnter` or
  `onMouseLeave` switched the trigger off. WeatherFx: switching `type` drew the old
  particles as the new kind; lightning removed bolts while iterating them; a parent
  handler switched the trigger off. Both: the loop ran forever after the effect ended,
  restarted on every parent render (the default `colors` array was new each time), and
  painted a frame before reduced motion was read.
- WeatherFx lightning never strikes more than twice a second, whatever the
  `intensity` (it reached 3.3 a second at 100, over the WCAG 2.3.1 flash threshold).

- **`Fade` no longer fades its own children.** The gradient, blur and pattern are
  painted on a layer behind them, so a button or label inside a Fade stays
  solid and sharp (a `Scroller`'s scroll buttons, and so `SegmentedControl`'s,
  came out half transparent). An in-flow Fade is now `position: relative` for
  that layer. `blur={0}` drops the backdrop filter instead of running a
  zero-radius one.
- **`Scroller` and `SegmentedControl` edges read on any background.** With the
  default `fadeColor` the strip's own edges fade with a mask under its scroll buttons, which reads on any
  background, instead of a blur-only band that smeared the tab under it into
  a grey box. A `fadeColor` keeps the colour fade, now rounded like the strip
  when `radius` is set. The buttons also come and go when the strip is resized,
  not only when it is scrolled.
- **`brandSeed` is the exact brand colour.** The seed's hex is now step 500, which every
  brand solid uses in both themes; before, only its hue was kept, so `brandSeed: "#0F766E"`
  never appeared on a button. The other steps keep the built-in contrast ladder and draw in
  around a seed that is darker or lighter than usual, so brand text on a light page stays at
  7:1 or better on white. `accentSeed` and `neutralSeed` work the same way. A `brandScale`
  numbered light to dark, the Tailwind way, now gets a warning in development: Once UI steps
  run dark to light, 100 darkest. AGENTS.md and the rules say how to set an exact colour.
- **A `Card` with `onClick` no longer submits a form around it** (it is `type="button"`),
  and a card given `width` or `fit` hugs that width instead of stretching (`maxWidth` still
  fills the row up to its cap).
- **Tooltips and hover cards open on keyboard focus only.** A dialog that focuses its close
  button as it opens after a click no longer shows the "Close" tooltip over its corner.
- **`ThemeSwitcher` marks the active theme in neutral**, not a brand-solid circle under
  `solid: "color"`.
- **The app starter**: `defaultTheme: "system"` so a first visit follows the device; server
  components import component subpaths for Turbopack; AGENTS.md's copy command works when a
  workspace hoists the package, and says to add `optimizePackageImports` to the project's own
  `next.config` rather than replace it. The `page` bundle no longer promises a quality bar
  and gold example it doesn't have.
- **`MegaMenu` panels stay inside the window.** A wide panel under a trigger near the
  right edge used to open past the side of the screen; it now moves left until it fits,
  16px from the edge, and a panel wider than the window keeps its left edge in view.
- **A DatePicker with no date hydrates in any month.** A page prerendered on 31 October
  and opened on 1 November threw React #418, "October" against "November". The month and
  year labels of a picker that opens on the clock's month now render on the client, as
  its day grid already did.
- **Two PieCharts on one page** no longer share gradient ids (one chart's colours
  could paint the other's slices), and a chart's x-axis ticks no longer search the
  whole data set each (slow on long series).
- **A Button or IconButton nobody can press now says so in development.** With no
  `onClick`, `href` or button `type` it renders a div, which is right as decoration inside
  a clickable Card and a dead control anywhere else. Lighthouse found such dead controls on
  Aveiro's pages. Development now warns when no interactive element is around one.
- **Pages with a CodeBlock or chart no longer collapse after hydration.** ThemeProvider,
  DataThemeProvider and LayoutProvider updated urgently as they mounted, so React threw
  away the server HTML of every lazy CodeBlock, chart, Map and MediaUpload still loading
  and showed the empty fallback until its chunk came. Docs component pages lost and
  regained 4,700 px of code examples (Lighthouse CLS 0.28 on mobile). Mount-time updates
  are transitions now, and the context values are memoized.
- **Media `priority` fetches the image at high priority under Next.** The Next adapter
  passed it on as next/image's `priority`, which Next 16 deprecated for `preload`: a
  preload link, with the image itself at normal priority. It now renders
  `loading="eager"` and `fetchPriority="high"`, as the DOM default already did.
- **Icon no longer brings the popover machinery with it.** Its `tooltip` prop imported
  HoverCard, so Animation and floating-ui shipped with every component that draws an
  icon: Button alone dropped from about 33 to 22 kB gzipped. The hover card now loads
  only for an icon that has a tooltip; server-rendered pages keep their HTML while it
  loads.
- **Several announcement tags on one page** no longer share `id="badge"`; each arrow
  follows hover on its own tag (2.x Badge).
- **RadioGroup `error` and `errorMessage` reach its radios**: each is `aria-invalid`
  and draws the danger look, as a RadioButton's own `error` does.
- **CodeBlock's header icons are grey again** (`neutral-weak`), as in 2.x; the tone
  split had dropped IconButton `color`, which drew them white.
- **CodeBlock's collapsed fade blurs 0.5rem again**, not `100rem`.
- **Feedback draws no empty icon box** when its icon does not resolve.
- **CodeBlock and HeadingNav render under jsdom**: their `calc()` lengths moved
  into custom properties, so `getComputedStyle` no longer throws in tests.
- **`FormErrorSummary` and `Field` line up.** The summary's entries start under its
  title instead of 20px further in, and sit 12px below it rather than 24px (the gap
  under any `Feedback` title before its children). A `Field`'s error and hint start
  under its label, at the same 4px inset, instead of 16px in.
  In development, an `Input` or `Textarea` inside a `Field` that sets its own `label`,
  `description` or `errorMessage` warns once: the Field owns those, so there is one label
  and every message lines up under it.

## 2.x fixes after 2.8.0 (shipped in 3.0.0)

### Added

- **`Select` gets `position="aligned"`.** The list opens with the selected option sitting
  exactly on the field and the others above and below it in their own order, as macOS draws
  a pop-up button (the first option, with nothing picked). A long list shows six and a half
  rows each side and scrolls the rest. Near a viewport edge, and on a searchable or multiple
  Select, it opens as the usual dropdown. The default stays `"dropdown"`. `DropdownWrapper`
  takes the same behaviour as `alignSelected`.
- **`ParticleFx` draws on a canvas and can gather into a mark.** `shape` (`"star"`,
  `"ring"`, `"diamond"` or your own points in a -1…1 box) gathers the `gather` share of the
  field around `focus`; `sparks` and `sparkColor` light a few of them up, and `glow`,
  `orbits` and `entrance` (particles fly in from scattered) finish the scene. Particles now
  twinkle by default (`twinkle={false}` to turn it off). Existing props keep their meaning;
  `intensity` is the pointer's reach as a percentage of the smaller side, as before.

### Changed

- **`ParticleFx` renders one canvas instead of a div per particle,** so a field of a
  thousand stays smooth, and draws square, slightly varied particles. Under reduced motion
  it now draws every particle, still, instead of capping at 30.

### Fixed


- **`Pulse` keeps pulsing for visitors who ask for reduced motion.** The global reduced-motion
  rule cut its halo to a single 0.01ms run, which left a flat full-size disc where the live dot
  should be. With reduced motion the halo now stays at a fixed size and fades in and out.

- **A CodeBlock's file tabs slide.** The row of files above the code is now a `SegmentedControl`,
  so the selected background slides from one file to the next instead of jumping, and the files are
  real tabs (arrow keys move between them). The rail draws no border of its own inside the block's.

- **Menu items no longer draw a border inside the menu.** The highlighted, hovered and focused
  states of `Option` (Dropdown, ContextMenu, Select, UserMenu) kept a 1px border, so the first item,
  highlighted as soon as a menu opened, read as a box nested inside the panel's border. They now
  show only the fill; keyboard focus keeps its brand ring.

- **A Select's highlight stays where the arrow keys put it.** The list scrolling under a
  resting pointer fired `mouseover`, which moved the highlight back under the pointer, so the
  keys seemed to skip or stick. The highlight now follows the pointer only when it moves.

- **`SegmentedControl`'s rail follows its options' corners.** Its radius was a fixed `l`,
  so small options sat in a rail that was too round. It is now the options' radius plus the
  4px padding (`s-4`, `m-4`, `l-4`), so the gap round the selected option stays even.
- **Dropdowns clip their content to their rounded corners.** A `Background` glow behind a
  menu's header (as in Stack's account menu) filled the panel's top corners square, past
  the rounded edge. The panel now hides what falls outside its radius.

## [2.8.0] — 2026-11-06

Minor: `SegmentedControl` gets a new `sliding` prop. It is on by default, which changes how
selection looks (an improvement that rides a minor, per RELEASING.md). Plus one `Banner` fix.

### Changed

- **`SegmentedControl` selection slides.** The selected background now slides along the
  rail to the picked option, morphing its width between options of different widths. It
  doesn't slide under reduced motion, `compact` keeps the static look, and
  `sliding={false}` turns it off. The first paint (and server render) is unchanged.

### Added

- **`EmptyState`.** What a page, panel or list shows before it has anything in it: a
  `visual` (a `Mascot`, a Cube Emote, an illustration) or an `icon`, a `title`, one line of
  `description`, and an `action` with an optional `secondaryAction`. `size` is `s` inside a
  table or list, `m` (default) in a card and `l` for a whole page; `titleAs` sets the
  heading level. `DataTable`'s own empty and no-results states are now built from it, with
  the same text and actions as before.

### Fixed

- **`Banner` dismiss button sits at the right edge again.** In production bundles the
  button's own `position: relative` could load after the banner's rule and win, which put
  the close button inline after the text instead of at the strip's right edge.
- **`Mascot surface="flat"` is flat.** The eyes no longer keep their white glint on the
  flat surface.
- **`DatePicker` opens without a second animation.** The calendar no longer wipes in through
  a blurred `RevealFx` mask after the dropdown has already faded in, and switching between
  the calendar and the time panel is instant instead of waiting 400 ms. Inline pickers show
  at once too.

## [2.7.0] — 2026-11-05

Minor: everything here adds new props, components or variants, changes the look of
existing components without changing their props (`Badge`, `Option`), or fixes bugs. No
consumer has to change code.

### Added

- **`Logo monogram`.** `<Logo text="Acme" monogram />` draws a plain mark for apps that
  have no logo yet: one of five shapes picked from the name (the same name always gets
  the same mark), in black on light and white on dark. Pass a string to draw those
  characters instead. `icon` still wins. The `Logo.text` gotcha now tells agents to use
  `monogram` instead of drawing placeholder SVGs, and the app starter's header uses it.
- **`emphasis` on `Flex` and `Grid`.** Draws attention to an element with an animated
  brand-to-accent edge that travels round the border. Each value names a look: `edge` is
  the edge alone, `glow` (or `true`) adds a soft halo for bars and inputs, `aura` a wide
  one for panels. It is a class, so the element stays a server component; it stands still
  with reduced motion, lies over a `border` of any width, and takes `--emphasis-from`,
  `--emphasis-to`, `--emphasis-width` and `--emphasis-duration`.
- **Globe and 3D buildings on `Map`.** `projection="globe"` curves the world when zoomed
  out, and `buildings="3d"` raises buildings to their height from zoom 13, coloured from
  the neutral surface up to the brand colour and repainted when the theme changes. A
  controlled `viewport` that jumps to another city now flies there instead of gliding
  (instant with reduced motion).
- **`closeLabel` on `Drawer`, `Dialog` and `Modal`.** The close button's tooltip and
  accessible name, for a UI that isn't in English. Defaults to "Close", as before.
- **`LogoLoader`.** A page or app splash drawn from a product's own SVG wordmark or
  symbol (`svg` markup or a `src` URL): each letter and shape is traced, left to right by
  default, then the logo fills in and holds. `onComplete` fires when the intro has played
  and `settled` shows the filled logo without replaying it. Only the SVG's geometry is
  read, so nothing else from the file reaches the page. With reduced motion the logo
  fades in instead.
- **Announcement banners.** `Banner variant="mesh"` draws a soft, slowly drifting
  gradient wash from the theme's brand and accent scales (`meshColors` picks others) under
  a scrim that keeps the text readable in dark and light. `link` adds an inline,
  underlined call to action; `dismissible` adds a close button, and `dismissKey` remembers
  the dismissal in the browser. `ThemeInit` reads remembered dismissals before the first
  paint, so a dismissed banner never flashes in. Banner stays a server component, and a
  caller's own `background` now replaces the default brand strip instead of clashing with it.

- **`Kbar` takes your own matching and ranking.** `filter={(items, query) => …}` returns
  the items a query shows, in order, and the palette renders exactly that, sections in the
  order of their first item, so an app can rank with typo tolerance or recent items first.
  Without it the case-insensitive match on name, keywords and section is unchanged. Its
  words (`labels`: dialog name, results, no results, the footer hints) can be translated;
  English stays the default. `KbarFilter` and `KbarLabels` are exported types.

### Changed

- **`Badge` redesign.** A compact pill (28px tall, `label-default-s`) on the surface
  colour with a hairline neutral border and neutral text, the icon in brand. The skewed
  shine that swept across it every few seconds is replaced by a short brand-to-accent beam
  that travels round the border, faster on hover and still under reduced motion. Padding,
  colour and text props still override the defaults.
- **Danger and selected `Option`s.** A danger item in a menu now hovers and takes focus
  as a soft danger tint with danger text, instead of a solid red block. At rest, its
  label and icon are danger-coloured too. A selected option gets a weak neutral fill
  with no border, so it no longer looks like a pressed button.

### Fixed

- **Theme providers render where storage is blocked.** In a sandboxed or third-party
  iframe, or with cookies off, reading `localStorage` throws a SecurityError, and
  `ThemeProvider` took the whole page down with it (seen in Sentry on Aveiro's embeds).
  `ThemeProvider` and `DataThemeProvider` now carry on without storage: themes still
  switch, the choice just isn't remembered.
- **`MegaMenu` panels stay inside the window.** A wide panel under a trigger near the
  right edge used to open past the side of the screen; it now moves left until it fits,
  16px from the edge, and a panel wider than the window keeps its left edge in view.
- **`Schema` image fallback.** With no `image`, JSON-LD pointed at `/og?title=…`, a route
  no template serves, so every such page carried a broken image. It now uses
  `/api/og/generate`, the same default `Meta.generate` uses for the social image.
- **An enlargeable `Media` shows a focus ring.** Its inline `outline: none` beat the
  `focus-ring` class, so tabbing to the image left no visible focus. The box now leaves the
  outline to `focus-ring`, which draws only for keyboard focus; a click still shows nothing.
- **`HeadingNav`, `Scroller` and `Swiper` respect reduced motion.** Their buttons, links and
  drag snap scrolled with `behavior: "smooth"` whatever the visitor's setting; under
  `prefers-reduced-motion: reduce` they now jump straight there. Everyone else still gets
  the smooth scroll.
- **Copying a heading's link or a `CodeBlock` works on plain http.** Outside a secure
  context (a dev server opened from a phone on the LAN) there is no `navigator.clipboard`,
  so the heading anchor did nothing and CodeBlock's copy button did nothing. Both now fall
  back to a hidden textarea and `document.execCommand("copy")`, and report the real
  outcome: the toast says when the link could not be copied, and CodeBlock's check only
  shows after a copy that worked. Where the Clipboard API works nothing changes.
- **`HeadingLink` takes a `label`.** It always named its copy link ("Copy link to …") from
  the text it could read in its children on the client, so a child that renders its own
  text dropped out of the name and a caller could not set it. `label` sets the name, as
  `MdxHeading` already does with a label built on the server; without it the name still
  comes from the children.

## [2.6.0] — 2026-10-24

### Added

- **`Mascot` turns into a cube while it works.** `working="cube"` swaps the mascot for a
  WebGL cube that scrambles and solves while `state` is `thinking`, then turns into the
  Once UI logo and morphs back. `sides` colors the faces (`"tints"` derives them from
  `color`), the gaps between pieces are hairline thin, and without WebGL or with
  reduced motion the flat mascot stays.
- **Poke the `Mascot`.** A click or tap squashes it with a surprised face; `poke={false}`
  turns it off.
- **Kawaii moods for `Mascot`.** `love`, `excited`, `laughing`, `embarrassed`, `crying`,
  `angry` and `confused` draw an everyday mood plus effects: heart, star or laughing
  eyes, blush, sweat, tears, an anger mark, and hearts, sparkles or a question mark
  floating up. `effects` adds any of them to any mood (`effects={["blush"]}`) or turns
  them off (`effects={false}`). Flat and cube draw the same glyphs.
- **Icon rail for `Nav`.** `collapsed` narrows a `Nav` to one icon column: labels,
  badges and section headings fade out but stay each row's accessible name, and
  `NavGroup`s close. `expandOnHover` opens it over the page, labels and all, while a
  mouse rests on it (after a short hover-intent delay) or the keyboard is in it,
  instead of a tooltip per icon; it keeps its collapsed width in the layout, so the
  content beside it never moves. Touch never opens it, Escape closes it, reduced
  motion drops the animation. `expandedWidth` sets how wide it opens (16rem by
  default).
- **`feather` on `Mask`.** How much of the radius the edge fades over, from `0`, a sharp
  circle, to `100`, the soft fade from the centre the mask has always had and still
  defaults to. With `cursor`, `feather={0}` reads as a lens or a torch carried over the
  page rather than a glow.
- **Map.** `@once-ui-system/core/map` draws an interactive map on MapLibre GL with free
  OpenFreeMap tiles (OpenStreetMap data, no key, no view limit). The basemap follows the
  theme and takes the page background token. Markers are React content (`MapMarker`, or
  `MapPin` for price pills and dots), `MapMarkers` renders items from data with optional
  clustering and an active item, `MapPopup` is a surface card above a point, and
  `MapCircle` marks an area in metres. `bounds` frames positions; `viewport` /
  `defaultViewport` / `onViewportChange` control the camera. Keyboard panning and zoom,
  reduced motion and a fallback without WebGL are built in. `maplibre-gl` (5 or 6) is an
  optional peer, loaded only when a map renders; `mapStyle` and `transformRequest` plug in
  a keyed tile provider.
- **`StyleScope`.** One site's or tenant's look inside another page: a site builder's
  preview, an agency's site on a marketplace, a venue's pages on a shared app. `config`
  takes the same keys as the config's `style` (brand, accent, neutral, solid, solidStyle,
  border, surface, theme, seeds, scales, page and surface backgrounds) and `fonts` a family
  per role. A seed or scale becomes a custom scheme for that subtree only, in a server-
  rendered `<style>`, so two scopes with different brands sit side by side and the first
  paint is right. Recolouring a nested brand, accent, neutral or solid relies on the
  nested-token fix (#282).
- **Stacked chat messages.** `stack` on `ChatMessageList` draws a quick run of messages
  from one author as one block: the bubbles close up and round less where they meet, the
  name and avatar show once, and the time and status show under the last one. Messages
  stack when they are next to each other with the same `from`, `name` and `variant`, sent
  within `stackWithin` minutes (5 by default). `ChatMessage` takes the position as `stack`.
- **`formatRelativeTime` and relative chat times.** `formatRelativeTime(date, { style,
  locale, now })` words a time as a distance from now in the reader's language through
  `Intl`: `"narrow"` (the default) is "now", "2m", "1h", "3d", "2w", then the date;
  `"short"` and `"long"` add "ago". `relativeTimeRefresh` says when the wording next
  changes. `timeFormat="relative"` on `ChatMessage` uses it and keeps itself current,
  with the full time on hover.
- **Image thumbnails in `ChatComposer`.** A picked or pasted image shows as a thumbnail
  with a remove button; other files keep their chip.
- **Cursor presets.** `cursor="soft" | "rounded" | "dot"` on `Flex` and `Grid` restyles
  every cursor in the subtree: the arrow, the pointer over controls, the I-beam over text
  fields and the blocked sign over disabled controls. The browser draws them from the
  stylesheet (`data-cursor`), so they never lag and touch never sees them. `rounded` and
  `dot` turn light in dark mode. For the whole app, `cursor` in the config's `style` (or on
  `ThemeProvider`); `ThemeInit` writes it before the first paint. `"system"` turns a preset
  off below it. Components that point or block (`.cursor-pointer`, `.cursor-not-allowed`,
  Table rows, Accordion, sliders) read the new `--cursor-pointer` / `--cursor-default` /
  `--cursor-text` / `--cursor-disabled` properties, so they follow a preset; unset, they are
  the browser's cursors as before.

### Fixed

- **The cube Mascot talks with one mouth.** While speaking (and laughing) the 3D and flat
  cube drew the mood's line and a small open ring on top of each other, so a happy smile
  showed a stray "o" in its middle. The mouth is now one outline that parts from the
  mood's line into an open mouth with the voice and closes back onto it.
- **The cube Mascot's open mouth is one unbroken line.** The outline used to start and end
  at its left corner, which left a visible nick there while it talked; the tube now closes
  on itself (`tube(..., closed)`).
- **A `DropdownWrapper` that leads with a search field keeps the caret in it.** With arrow
  navigation on, the field took focus as the panel opened and lost it a frame later to the
  selected option, so a site switcher or command menu opened with nothing to type into.
  The field now keeps focus (taken once it is actually visible: Input's transition keeps it
  hidden for a frame after the panel is placed), and ArrowDown moves from it into the list.
- **`DropdownWrapper` opens with a softer grow.** The panel scales from 0.96 rather than
  0.9 as it fades in, still from the corner anchored to its trigger: a tall panel's far
  edge travelled about 40px, which read as a pop rather than an opening.
- **A node as `cursor` on `Flex` and `Grid` works with controls inside.** It stepped in front
  of buttons, links and inputs: the native pointer showed beside it, and an input lost its
  I-beam. It now steps aside wherever the native cursor is back, and over a nested element
  with a follower of its own. It moves without a React render (it re-rendered on every
  pointer move), no longer flashes in the top-left corner on entry, sits above dialogs and
  menus, ignores touch input on hybrid devices, and fades in and out (instantly under
  reduced motion).
- **`data-brand` on a nested element recolours it on its own.** The brand tokens
  (`--brand-solid-*`, `--brand-background-*`, `--brand-alpha-*`, the solid border and inset)
  were resolved on `<html>`, so a section with only `data-brand="red"` kept the page's brand
  unless it also set `data-theme`. They now resolve again on every nested `data-brand`, in
  dark and light and under every `data-solid` style. `data-accent` and `data-neutral`
  get the same (the neutral ramp, `--page-background`, surfaces and contrast solids).
  The solids follow the nearest `data-solid`, and an element with its own `data-solid` keeps it.
- **A cursor keyword survives a `style` object.** `Flex`/`Grid` with `style` (or a responsive
  value that needs the client) dropped `cursor="interactive"` and every other keyword, and a
  keyword with a class was also written inline, where nothing could restyle it.

## [2.5.0] — 2026-10-21

### Added

- **Animated reactions: `Reactions` and `Reaction`** (Social module). `Reactions` is the
  row under a post, comment or message: a chip per reaction in use with its count, and an
  add button that opens every option. Each reaction has its own gesture (a heart beats, a
  thumbs-up nods, a laugh shakes, fire flickers); a pick plays it, bursts a few copies out
  of the chip (`effect="float"` lifts one away instead) and rolls the count. One reaction
  per person by default, several with `multiple`; `value` / `defaultValue` /
  `onValueChange`. The counts follow the viewer's pick at once and settle on the next
  `counts` without counting them twice. A reaction can be an app's own image (`src`, such
  as an animated WebP) with a `motion` of its choice, or drawn by `renderGlyph`. Nothing
  moves under reduced motion. `Reaction` is one glyph with its gesture, on hover, on a
  loop or on demand.

- **Apply button in DatePicker's time panel.** "Back to calendar" was the only way out of
  the time panel and read as going back, not as confirming. Apply calls the new `onApply`
  with the picked date and time and closes the `DateInput` or `DropdownWrapper` the picker
  is in; a standalone picker returns to the calendar. Its text is `labels.apply`.

### Fixed

- **DatePicker time panel in a `DropdownWrapper` closed on the stepper chevrons.**
  DropdownWrapper read any child with a `value` prop as an option and gave it a "pick and
  close" click handler, which replaced DatePicker's own. Day clicks survived, but the hour
  and minute chevrons, AM/PM and "Back to calendar" closed the dropdown. Options are now
  matched by type (`Option`, `data-value`, `role="option"`, a native button). DatePicker
  also runs a caller's `onClick` next to its own instead of losing its handler to it.

## [2.4.0] — 2026-10-20

### Added

- **`prefix` on `NavItem`.** Any node before the label, such as an `Avatar` on a link to
  a person or a team. NavItem left out ToggleButton's `prefixIcon` and had only `icon`, an
  icon name, so a sidebar of people had to pass a hand-built Row as `label`. The prefix
  sits where the icon would and is hidden from assistive tech, so the link is still named
  by its label alone.

- **`optimizePackageImports` in the Next.js setup.** The installation page and the agent
  app starter (`ai/starters/app/next.config.ts`) now set
  `experimental.optimizePackageImports: ["@once-ui-system/core"]`. Without it, a server
  component importing from the package root shipped about 110 kB of extra JavaScript on
  every route of an app migrated to Once UI.

### Fixed

- **The 2.0 codemod no longer hangs on `https://` in JSX text.** In
  `<Input prefix={<Text>https://</Text>} />` the scanner read `//` as a line comment and
  swallowed the closing brace, so the Input was skipped; with a second such element later
  in the file, attribute scanning stopped advancing and the codemod never finished. The
  shared scanner helpers now skip JSX children as text (so `//`, `/*` and apostrophes in
  them open nothing) and stop on a value they cannot read instead of looping on it.

## [2.4.0] — 2026-10-20

### Added

- **`"auto"` on every margin prop.** `marginLeft="auto"` pushes an item to the end of its
  row and `marginX="auto"` centres a block, on Flex, Row, Column, Grid, Text and Heading
  and in breakpoint objects (`s={{ marginLeft: "0" }}` undoes it). Margins took tokens
  and numbers only, so this was a type error agents hit in 3 benchmark first attempts,
  one of them in the 2.1.0 claim run. Foundations adds the `.m-auto`…`.ml-auto` classes
  and their breakpoint variants; padding and gap have no `auto`.

- **`onSelect` on `UserMenu`.** Called with the `value` of the Option picked from
  `dropdown`, by click or keyboard: DropdownWrapper's `onSelect`, passed through, so a
  menu of actions needs no `onClick` on every Option.

- **Validator rules for the type errors agents still make.** `validate-ai-code` now
  names the fix where tsc only names the rejected prop: CSS alignment names
  (`horizontal="space-between"`, `"flex-start"`) and a bare `between` on Row or Column
  (`--fix` rewrites both), `vertical="baseline"`; `href`, `type` and `span` on a layout
  primitive and `as="form"` with a form-typed handler (use `Card href`, `Card onClick`,
  `gridColumn`, a native `<form>`); `mobileDirection`-style names and a breakpoint
  object on a component that takes none (`Button s={{ fillWidth }}`). Over the
  benchmark transcripts it flags 25 of the 76 Once UI attempts that failed typecheck,
  and 1 of 185 that passed.
- **`semantics="radio"` on `SegmentedControl` and `ThemeSwitcher`.** For a choice
  among settings rather than a view switch: a `radiogroup` of `radio`s with one tab
  stop, where the arrow keys move and choose. The defaults (`"tabs"`, `"toggle"`)
  are unchanged.
- **`labels` on `OTPInput` and `TagInput`, `interactive` on `Chip`, `pauseLabel` and
  `playLabel` on `Carousel`'s `play`.** The new names and announcements below can be
  translated. `<Chip interactive={false} onRemove>` makes the label plain text, for a
  chip whose one action is its removal.
- **Search, filters and a toolbar on `DataTable`.** `searchable` adds a 32px search
  field, and a column's `filter: { options }` adds a select beside it; `toolbar` takes
  your own controls. Both work on DataTable's state or yours (`search`, `filters` and
  their change handlers). On the client DataTable filters the rows itself; with `count`
  or `total` it only reports, and `onQueryChange` hands a server table its page, page
  size, sort, search and filters in one call per change. A query that matches nothing
  now shows "No results" with a clear button, not "No data available".
- **Responsive and user-picked columns on `DataTable`, and `hide` on `Table` headers.**
  `hide: { s: true }` drops a column at a breakpoint and below with CSS, so the server
  render is already right; tables no longer have to overflow sideways on a phone or
  wait for JavaScript to hide a column. `columnsMenu` lets readers show and hide
  columns, and `columnVisibility` lets the app save that choice.
- **`keepRowsWhileLoading` on `DataTable`.** While a server table loads the next page
  or search, the last rows stay on screen, dimmed, instead of flashing skeleton rows on
  every keystroke.

- **Scales per theme: `brandScale={{ light: { … }, dark: { … } }}`.** One ramp served
  both themes, so an accent tuned for dark (a lime that glows on near-black) read wrong
  on light, and fixing it took CSS. The flat shape still applies to both; a theme left
  out uses the other's. `ThemeInit` renders both on the server, keyed off `data-theme`,
  and a `theme="dark"` subtree gets the dark ramp. Same for `accentScale` and
  `neutralScale`.
- **`pageBackground` and `surfaceBackground` in `once-ui.config` `style`.** The light
  page (off-white) and the filled surface (white) could only change through selector
  overrides. Each takes a token or any CSS colour, once or `{ light, dark }`, and
  `ThemeInit` renders it before the first paint.
- **A weight per font family: `--font-body-weight-strong` and friends.** `.font-strong`
  and the other weight classes read `--font-weight-display-*` on every family, so bolder
  body text also changed headlines and labels. `--font-<family>-weight-<weight>` (for
  `heading`, `body`, `label`, `code`) now changes only that family; unset, each still
  falls back to the display weight, so nothing renders differently.

- **`Tag` and `Badge` inside a sentence: `as="span"`.** Both rendered divs, which are not
  allowed in a `<p>`, so a status tag in body copy was invalid HTML and hydration
  warnings. With `as="span"` every element in them (the Badge arrow included) is a span
  and they flow inline. The default is still the div, unchanged.
- **`StatusIndicator` takes theme roles and every palette.** `color` adds `brand`,
  `accent`, `neutral`, `info`, `danger`, `warning` and `success`, which follow the theme's
  scheme for that role, plus `rose`, `mint`, `dusk`, `sand` and `slate`. The existing
  names paint as before.
- **`NavItem` `badge` takes text.** `badge="New"` prints as given and is read as its text;
  a number is still a count that hides at 0, prints `9+` above 9 and reads "12 unread".
- **`titleVariant` on `Accordion` and `AccordionGroup`, and `radius="none"` on
  `Accordion`.** The title was fixed in `heading-strong-s`, so a FAQ in body type needed a
  wrapper per title; the default is unchanged.
- **`text` on `Logo`: a text wordmark.** For a brand with no wordmark file, the name is set
  in the heading font at the logo's size, after the icon, and names the link. `wordmark`
  stays an image source.
- **`toolbar`, `hint` and `sendIcon` on `ChatComposer`: a row of controls under the
  field.** Chips, a model picker or attachments go on the left after the attach button,
  a hint such as "Enter to send" and the send button on the right, and `sendIcon` swaps
  the paper plane. Two agents rebuilding the same assistant app both hand-built this
  around the composer. Without the new props the composer renders exactly as before.
- **`scroll={false}` and option `description` on `SegmentedControl`.** In a narrow
  sidebar the scroll strip clipped the last option behind its Next button; without it the
  options share the row equally and truncate a label that does not fit. `description`
  adds a second, dimmer line under an option's label.
- **`suffixIcon` on `Chip`**, the counterpart of `prefixIcon`, for a chevron on a chip
  that opens a menu.
- **AI working states: `WorkingIndicator` and `LogoSpinner`.** `LogoSpinner` is a loader
  drawn from the Once UI mark: the four tiles part, turn a quarter and click back
  (`variant="wave"` lifts them one at a time). `WorkingIndicator` puts it next to a verb
  that changes every few seconds ("Imagining…", "Noodling…", "Kerning…"), with an
  optional elapsed count and hint. The words are yours to replace through `verbs`, or
  extend from the exported `workingVerbs`. Both take the brand color, so they follow a
  chat theme, and both keep signalling under reduced motion without moving.
- **Voice chat animation: `VoiceVisualizer` and `useAudioLevel`.** An orb (or a compact
  bar meter) with its own motion for idle, listening, thinking and speaking. Hand it a
  microphone `MediaStream`, the reply's `<audio>` element or an `AnalyserNode` and it
  follows the real sound, written to CSS variables each frame so React never re-renders;
  or pass a `level` your voice SDK already gives you. `useAudioLevel(source)` returns the
  same 0–1 loudness for your own visuals. Under reduced motion the stand-in animations
  stop and live audio shows as glow and bar height.
- **A mascot for assistants: `Mascot` and `mascotLook`.** One soft, single-color shape with
  eyes that idles, listens, thinks, speaks and sleeps, with eight moods on top (happy,
  surprised, sad, skeptical, wink, focused, determined). By default the eyes are tiles of
  the Once UI mark, and while it thinks they turn like `LogoSpinner`. Eyes follow the
  pointer across a body that reads as round, lids shape each expression, and speaking
  moves the body (and mouth) with a `level` or the reply's audio `source`. Every part of
  the look is a prop: color, outline (`roundness`, `aspect`, `bodyPath`), `surface`, eye
  shape, size and placement, `mouth`, `brows`, `cheeks`, an SVG `accessory` and a
  `personality`; `seed` (or `mascotLook(seed)`) picks a whole look so each product gets
  its own character. Under reduced motion it holds still and keeps its expressions.

### Fixed

- **A labelled `TagInput` with tags no longer draws its label over the first tag.** The
  resting label sat at half the field's height, and the tags make the field taller; the
  label now floats above while there are tags, as it does once there is text.
- **Chart `data` takes rows typed with an `interface`, and `readonly` arrays.**
  `DataPoint[]` has an index signature, which an interface never satisfies, so
  `data={revenue}` with `revenue: RevenuePoint[]` failed to compile (2 of the 7
  first-attempt type errors in the 2.1.0 claim run). Every chart reads the rows by key
  as before.

- **Avatar's `statusIndicator` takes every StatusIndicator colour.** The dot is a
  StatusIndicator, but `color` named only green, yellow, red and gray, so
  `{ color: "orange" }` for "away" failed to compile and would have rendered fine.

- **DateRangeInput and DateRangePicker take a `value` with either end left out.**
  `{}` is no range and `{ startDate }` a range still being picked, so the
  `{ startDate?: Date; endDate?: Date }` state apps write type-checks. `onChange` still
  hands back both keys.
- **`StylePanel`'s rows are radio groups.** Each row of swatches or segments is a
  `radiogroup` named by the row's label, its options `radio`s: one Tab stop per row
  instead of one per swatch (over forty in the colour rows), and the arrow keys move
  and choose. The segmented rows were tab lists with no panels. Looks and `labels`
  are unchanged.
- **`OTPInput` reads as one code.** The boxes are a `group` named "One-time code"
  (or by `aria-label`); the first asks for `autocomplete="one-time-code"`, and a whole
  code set by autofill fills every box instead of being refused.
- **`TagInput`'s tags are a list, and Backspace removes the last one.** In an empty
  field Backspace takes the last tag, and a polite live region says which tag went.
  A tag's label is no longer a focusable "pressed" toggle that did nothing, and
  removing a tag puts focus back in the field rather than on the page.
- **`HoverCard`'s links and buttons can be reached from the keyboard.** The card is
  in a portal at the end of the page, so Tab from its trigger skipped it, and blurring
  the trigger closed it. While it is open, Tab now goes from the trigger into the card
  and on to what follows the trigger; focus moving between the two keeps it open, and
  Escape from inside the card returns focus to the trigger. The trigger is marked
  `aria-expanded`/`aria-controls` (or `aria-describedby` for a card of text). Only
  keyboard focus opens it; the pointer behaves as before.
- **`Carousel` autoplay can always be stopped (WCAG 2.2.2).** `play={{ auto: true }}`
  had no pause button and an interval of 0: each `play` field now has its own default
  (`interval` 3000, `controls` on unless `false`). Autoplay holds while the pointer is
  over the carousel, stops when keyboard focus comes in (the button then offers Play),
  and does not start under reduced motion. The
  carousel is a named group with `aria-roledescription="carousel"`, each slide a
  "slide" ("2 of 5"), and slide changes are announced politely only while it is not
  moving on its own.
- **Text in a `theme="dark"` (or `data-theme`) subtree follows the subtree's theme.**
  The default text colour was resolved once on `<html>` and inherited, so a dark hero on
  a light page kept dark text unless every `Text` set `onBackground`. An element with
  `data-theme` now reads `--neutral-on-background-strong` again, at zero specificity, so
  colour classes still win. Pages without a themed subtree are unchanged.

- **`Kbd` no longer wraps.** "Ctrl K" in an `Input` suffix broke onto two lines, stood
  38px tall and stretched a 32px field to 40px. A key cap now stays on one line and keeps
  its width in a tight row.

## [2.3.0] — 2026-10-19

### Added

- **An app starter agents copy instead of writing: `ai/starters/app/`.** A Next.js App
  Router setup with Once UI's CSS, fonts, providers and a switchable dark-first theme in
  the root layout, and a signed-in shell (sidebar with `Nav`, top bar with breadcrumb,
  ⌘K palette, theme switch and account menu, raised content panel, phone drawer) mounted
  once for its routes. The product name, user and nav live in one file. `AGENTS.md` and
  the section `once-ui-init-agent` writes point agents at it. In our own test runs on the
  same five-route app, agents starting from it used about half the tokens and model calls
  and passed the same checks, where agents without it locked the theme switch or lost
  the app fonts.

- **`defaultTheme` on `ThemeProvider` and in `once-ui.config` `style`: a starting theme
  the visitor can change.** `theme: "light"` forces light and ignores `setTheme`, so a
  light site with a working theme switch had no clean setup; two agents rebuilding the
  same app both worked around it. `ThemeInit` paints `defaultTheme` before first load,
  and choosing "System" with a non-system default is now saved, so a reload keeps it.
- **`brandScale`, `accentScale` and `neutralScale`: exact brand colours, step by step.**
  `{ 100: "#…", …, 1200: "#…" }`, the same shape as the native package's. A seed fills
  the steps a scale leaves out; without a seed the scale needs step 600. `ThemeInit`
  renders them on the server like a seed. Before this, matching a brand book meant
  overriding semantic variables in CSS with selector hacks.
- **Icons `arrowUp`, `arrowDown`, `cube`, `grid`, `newspaper`, `people` and `menu`.**

- **`size="xxs"` on every text field: 32px, the height of a small `Button`.** Field
  heights run a step above the button scale (`xs` 40px, `s` 48px, `m` 56px), so a
  dashboard toolbar could not be all small controls: the shortest field was as tall
  as an `m` Button. `Input`, `Textarea`, `Select`, `NumberInput`, `DateInput`,
  `DateRangeInput`, `PasswordInput`, `ColorInput`, `TagInput` and `Form` take `xxs`
  (the type is `FieldSize`, `TShirtSizes | "xxs"`). It is rounded at `radius-m` and
  insets its prefix and suffix 8px, as a small Button does. A 32px field has no room
  for a floating label, so at `xxs` the `label` shows as the placeholder (unless one
  is set) and stays the accessible name through a visually hidden `<label>`. A
  searchable `xxs` Select opens an `xxs` search field, and `NumberInput` puts its
  steppers side by side. No touch height floor at this size. Existing sizes and the
  `m` default are unchanged.
- **One look for a whole sidebar: `Nav` and `NavSection`.** Wrap NavItems and NavGroups
  in `Nav` and set `density` (`compact` 32px rows with the small label, `normal` 40px,
  `spacious` 48px), `variant` (`solid` fills the current row, `subtle` also dims the
  rest, `minimal` marks it by weight alone) and `rail` (the line down an open group)
  once. `NavSection` is the small dim heading over a block of rows, with an optional
  `action`. Rows outside a `Nav` look as before; an explicit `size` on a NavItem still
  wins. A selected NavItem with an `href` now carries `aria-current="page"`, and a
  NavGroup header's icon lines up with the NavItems beside it.
- **Reorderable lists: `Sortable`.** Wrap a list in `Sortable` and each row in
  `Sortable.Item`, and apply the new order in `onReorder`. A mouse or pen drags after a
  4px move, a finger after a 200ms press (so taps and scrolling still work), and the
  keyboard picks a row up with Space, moves it with the arrow keys and drops it with
  Space. Every step is read out to screen readers, the rows slide aside with the macro
  transition or jump with reduced motion on, and dragging near an edge scrolls. Lists
  that share a `group` trade rows through `onMove`; inside a `Nav` the rows keep its
  spacing, and a closed `NavGroup` opens when a row is held over it. With `handle`, rows
  drag only from a `Sortable.Handle`. No dependency. Also new: the `grip` icon and
  `arrayMove`.
- **A file and folder tree: `FileTree`.** Pass `items` (files, and folders with
  `children`) and it renders an indented tree that the arrow keys walk: Up, Down, Home and
  End move through the visible rows, Right opens a folder or steps into it, Left closes
  it or goes to its parent, and Enter or Space selects. Selection and open folders work controlled (`selectedId`,
  `expandedIds`) or uncontrolled (`defaultSelectedId`, `defaultExpandedIds`), with
  `onSelect`, `onExpandChange` and `onItemClick`; `renderItem`, `emptyState`, `loading`
  and `loadingState` cover custom rows and empty or loading trees. Contributed by
  @kadrxy.
- **`Kbar` opens from your own button.** `open` and `onOpenChange` make it controlled,
  `children` is optional, and ⌘K still toggles it.
- **Props agents kept reaching for.** `Text` and `Heading` take `flex`, and `xl` to `xs`
  with `hide`. Width and height props take `"auto"` and `"fit"` (fit-content).
  `VisuallyHidden as="a"` takes `href`.

### Changed

- **Light mode has depth, like dark mode.** The light page background is now a soft
  off-white (`neutral-1200`) and surfaces stay white, so cards, dialogs and panels lift
  off the page instead of relying on borders alone. Neutral text is a step darker
  (`on-background-medium` 400 → 300, `weak` 500 → 400) and coloured `weak` text moves
  to 400, so every text token stays above WCAG AA 4.5:1 on the new page colour. Dark
  mode is unchanged. Light solid fills (buttons, badges, `data-solid="color"` brand
  solids and `--brand-color-*`) move from step 600 to 500, the same step dark mode
  uses: white labels on 600 measured 3:1, below AA. In light mode `Input`, `Textarea`
  and the fields built on them are white with a `neutral-border-strong` edge instead of a
  gray fill, which read as disabled. Apps that set `background="page"` on white-only artwork may want
  `surface` instead.

### Fixed

- **`hide: false` at a breakpoint no longer hides anything.** `s={{ hide: open }}` on a
  `Column` hid it on desktop whenever `open` was false, and `l={{ hide: true }}
  s={{ hide: false }}` stayed hidden above `l`. A breakpoint's show class now applies
  only inside its own media query, and is emitted only where a wider breakpoint hides
  the element.
- **`Textarea`'s floating label lines up with `Input`'s at every size.** The resting
  label sat 18px from the top at every size, so it rode low in `xs` and `s` fields and
  high in `l` and `xl`, and an `xs` textarea was 4px taller than the input beside it.
- **A `Setting` row with a string label is 4px shorter.** The label was wrapped in an
  extra span that took the body line height; the row now measures as designed.
- **`MatrixFx` is no longer blank under reduced motion.** Its first size report cleared
  the canvas and nothing redrew it; a real resize now rebuilds the grid and redraws.
- **`ThemeProvider` no longer causes a hydration mismatch.** It read the saved theme
  during the first render, so anything showing `theme` or `resolvedTheme` rendered
  differently on the server (React #418). The saved theme is now applied in a layout
  effect, before paint.
- **`--font-heading`, `--font-body`, `--font-label` and `--font-code` no longer beat the
  app's own fonts.** Their placeholder declarations (each `var()` of itself) sat on
  `:root`, so they won over a next/font class on `<html>` whenever tokens.css loaded
  later, and the cycle left the font invalid. They are declared on `:where(:root)` now,
  at zero specificity.

- **A docs page of CodeBlocks could fail hydration at random (React #418).** Prism
  highlights every `code[class*="language-"]` in the document a frame after it loads
  unless `Prism.manual` is set first. That pass reached server-rendered CodeBlocks React
  had not hydrated yet and rewrote their text into token spans, so whichever page lost
  the race threw a text mismatch. CodeBlock now sets `Prism.manual` before importing
  Prism and highlights only its own element, as it already did.

- **Types that refused what the components already do.** `SegmentedControl`'s
  `onChange` is optional, so an uncontrolled control with only `defaultValue` compiles.
  `StatusIndicator`'s `color` (defaults to `blue`), `Skeleton`'s `shape` (defaults to
  `line`) and `InteractiveDetails`' `onClick` are optional. `LetterFx`'s `charset`
  takes a string as well as an array. A `KbarItem` no longer needs `shortcut` or
  `keywords`. `CursorCard`'s `placement` takes the corners it positions by
  (`"bottom-right"`, `"top-left"` and the rest) instead of the start/end alignments it
  never handled.

### Accessibility

- **Dialogs and focus.** In `Dialog` and `FocusTrap`, Tab walks the page order and
  wraps, and focus moves into a dialog when it opens. The dialog's description is its
  `aria-describedby`, and `aria-labelledby` is set only when a title renders. The
  `StyleOverlay` trigger is a real button and its panel a named dialog that takes focus
  and closes on Escape.
- **Keyboard.** `InfoTip` and other hover triggers open with Enter and Space;
  `ContextMenu` closes on Escape; `Select` options show keyboard focus; `NumberInput`'s
  steppers leave the Tab order (the arrow keys step); the `MediaVideoPlayer` seek bar
  takes focus, reads the time, and jumps with Home and End; an enlargeable `Media`
  image is a button; `Swiper` keeps focus when Previous or Next disappears at an end;
  a scrolling `DataTable` can be focused, as `Table` can.
- **Announcements.** The first toast is read (the `Toaster` live region exists before
  it), danger and warning `Feedback` are alerts and the rest polite status, `TypeFx` and
  `LetterFx` are read once instead of every frame, `Timeline` is a list with
  `aria-current="step"`, `LinearGauge` and `RadialGauge` are named meters, and
  CodeBlock's Copy says "Copied".
- **States.** A disabled `Fieldset` disables the `Checkbox`, `Switch`, `RadioButton` and
  `RadioGroup` inside it. `ToggleButton` is `type="button"` with `aria-pressed`,
  `Button` and `IconButton` set `aria-busy` while loading, and a focused field's border
  darkens. Under `prefers-reduced-motion` transitions end at once (`Spinner` keeps
  turning).
- **No shared ids.** `Table`, `Kbar` and the gauges no longer reuse a fixed id when a page
  has two of them.

### Docs

- **Agents need fewer follow-up reads.** A new `app-shell` task bundle carries the
  sidebar and header components, `selectNavHref`, `useTheme` and both shell layouts.
  Bundles include the props of the components they extend and name the task's hooks;
  the settings bundle adds `Table` and `NavItem`, and `page.md` adds `Switch` and
  `SegmentedControl`. `IconName` and the breakpoint keys are plain word lists, so every
  bundle is about 3% smaller. `AGENTS.md` tells agents to read `app/layout.tsx` with the
  bundle and to open project files by path.
- **Every example and props table is checked against the code.** `check:docs` in the
  docs app typechecks the 1,300-odd examples on the docs site, in the agent harness's
  rules, recipes and gotchas, and in the READMEs against the built package, and checks
  each props table against `ai/spec.json`. CI runs it before the docs build. It found
  168 problems, now fixed, among them `Background` opacities written as `0.5` for a
  0 to 100 scale, `radius="none"` on `Button` where the prop is `corners`, `Timeline`
  items in a `"completed"` state that does not exist, streaming-chart examples written
  against Recharts' API, and imports from the pre-package `@/modules` path. Twenty-one
  hand-written props tables now read their rows from the spec, and `HeadingNav`,
  `IconProvider`, `Meta`, `Schema` and `OgRoutesProvider` have API tables.
- **Every docs page is opened in a browser.** `check:render` opens each page of the
  built site, presses its previews' controls with the clock a day past the build, and
  fails on anything that throws or logs an error. CI runs it after the docs build. It
  found the `EmojiPicker` preview throwing on every click (it had no `onSelect`), the
  date pickers' examples showing the time the docs were built, and the footer's
  Changelog link logging a CORS error on every page.
- **The agent spec gives `Flex` and `Grid` their defaults.** `position` defaults to
  `relative` and `scrollbar` to `minimal`; the spec read the defaults from the wrong
  file and listed none.

## [2.2.1] — 2026-10-18

### Fixed

- **The `bin` paths are written without `./`.** npm 11 warns that `./scripts/...` bin
  paths are invalid and may drop them in a later version; `once-ui-init-agent` and
  `once-ui-validate-ai-code` keep working either way.
- **`RevealFx` clears its mask timer on unmount.** Unmounting it while `revealed` was
  animating set state on an unmounted component.

## [2.2.0] — 2026-10-18

### Added

- **`labels` on the date components and `Select`.** `DatePicker`, `DateInput`,
  `DateRangePicker` and `DateRangeInput` take `labels` for the picker's own words:
  `previousMonth`, `nextMonth`, `backToCalendar`, `hours`, `minutes`, `am`, `pm`, and
  `month` and `year`, functions that name the month and year buttons from the value
  they show. `Select` takes `labels={{ search, clear }}` for its search field and clear
  button. Omitted fields keep the English default, as `Scroller`'s and `StylePanel`'s
  `labels` do.
- **`locale` reaches the time picker.** The header time and the AM/PM control are
  written in the locale's order and words (`午後01:14` for `"ja"`); `labels.am` and
  `labels.pm` override the words. Without `locale` the time reads as before
  (`01:14 PM`).
- **Mobile-ready core.** Components work on a phone and in a Capacitor app
  without changing how they look on a desktop:
  - **Touch targets.** On a coarse pointer, `Button`, `IconButton`, `ToggleButton`
    (and `SegmentedControl`, `Pagination`), `Checkbox`, `RadioButton`, `Switch`,
    `Chip`, `NavIcon`, the `Carousel` indicators and the media players' seek bars
    take taps from at least 44 px around them. The drawn size and layout stay the
    same; an invisible area catches the tap.
  - **Safe areas.** New `--safe-area-top`, `--safe-area-right`, `--safe-area-bottom`
    and `--safe-area-left` tokens read the device insets (0 unless the page sets
    `viewport-fit=cover`). `Toaster`, `ScrollToTop`, `Drawer`, `Dialog`, `Modal`,
    `Kbar` and the full-screen `CodeBlock` keep clear of the notch and the home
    indicator. New `--touch-target` token (2.75rem).
  - **No sticky hover.** Hover styles only apply where the pointer can hover, so a
    tapped button no longer stays highlighted. `Carousel` arrows stay visible on
    tablets, which have no hover to reveal them.
  - **Hover detection.** `HoverCard`, `Hover`, `CursorCard` and `TiltFx` decide
    "touch device" from `(hover: none)` instead of touch support, so laptops with
    a touchscreen keep their hover cards and effects.
  - **Viewport units.** The enlarged `Media` overlay is pinned to the viewport's
    edges instead of `100vw` by `100vh`, which ran under a phone's toolbar, and
    `Mask` sizes its radius in `svh`.
  - A test (`mobile-ready.test.ts`) fails on unguarded `:hover`, `vh`/`vw` lengths,
    fixed UI without safe areas, and the touch targets above going missing.
- **Form building blocks.** `Field` puts a label, hint and error
  around any control and wires its `id`, `aria-describedby`, `aria-invalid` and
  `aria-required`; `Input`, `Textarea` and the fields built on them also draw their
  error styling from it. `Fieldset` is a real `<fieldset>` with a legend and
  description that lays its fields out like a `Form`. `SubmitButton` shows a spinner
  and ignores repeat presses while its form submits. `FormErrorSummary` lists every
  error after a failed submit, takes focus, and links to each field. `Form`'s
  `onSubmit` can return a promise, which keeps the form pending (`aria-busy`) until it
  settles, and `pending` sets that state from outside. `useField()` and
  `useFormPending()` expose both states to custom controls.
- **Chat building blocks.** Five components for chat interfaces, from the root
  package: `ChatMessage` (a bubble with its author, time and delivery state;
  `from="self"` sits on the right, `grouped` lines up follow-ups, a failed
  message can offer a retry), `ChatMessageList` (a `log` live region that
  starts at the newest message and follows new content while the reader is at
  the bottom, with `onReachStart` for loading history), `ChatComposer` (a
  growing field where Enter sends and Shift+Enter starts a new line, an
  optional attach button, pasted images, and a send button that waits for an
  async `onSend`), `TypingIndicator` (three dots in a `status` region that
  fade instead of bouncing under reduced motion) and `ConversationItem` (an
  inbox row with the last message, its time and an unread count, as a link or
  a button). Every label can be replaced for another language. The AI
  harness's `chat` task lists them first. Docs: Modules → Chat.

- **Design tokens as JSON.** `@once-ui-system/core/tokens.json` is the token cascade as
  one JSON file (colours as hex, references kept), for native apps and design tools. The
  React Native preview, `@once-ui-system/native`, reads it; that package ships on `next`
  only.

### Changed

- **AI harness: one read per task.** `AGENTS.md` routes a task to
  `ai/bundles/{id}.md`, one Markdown file with the task, its components, rules and
  gotchas, instead of a JSON bundle plus spec lookups, so an agent reads far less to
  build a page. The JSON bundles stay.

### Fixed

- **DatePicker: the week starts on the locale's first day.** With `locale="de"` the
  calendar showed German names in a week that started on Sunday. It now starts on the
  locale's first day (Monday in most of Europe), read from `Intl`. Without `locale`,
  and in browsers with no week info (Firefox), it still starts on Sunday.

- **`DateRangeInput` gave both its fields the same `id`**, and with it the same error
  and description ids. The fields are now `{id}-start` and `{id}-end`.
- **The date picker's month and year buttons were named by their value alone**
  ("March", "2026"), which does not say what they do. They are now named
  "Month: March, change month" and "Year: 2026, change year", which `labels.month`
  and `labels.year` translate.
- **`AccordionGroup` with `autoCollapse={false}` never opened.** Each item now keeps
  its own open state, so several can be open at once.
- **`Checkbox`, `RadioButton` and `Switch` dropped native input props.** `onChange`,
  `onBlur`, `onFocus`, `required`, `form` and the rest went to the label beside the
  control (and nowhere without a label). They now reach the hidden input, clicks and
  keys fire its `change` event, and blur reports the input as its target, so
  react-hook-form's `register()` works. `onToggle` is unchanged.
- **`OTPInput` spread its div props onto every digit field**, after the field's own
  handlers: a caller's `onChange` broke typing, an `id` repeated on each field, and
  `className` was dropped. They now go on the wrapper; `onChange` and `onKeyDown`
  still see each digit's event as it bubbles.
- **Every `Badge` without an `id` got `id="badge"`**, so badges on one page shared
  it and each arrow followed the first. Each badge now gets its own.
- **`width="320px"`, `maxWidth="40rem"` and other px, rem and em strings failed the
  type and rendered no size.** `CSSUnit` now takes them, on sizes, offsets and
  `translateX`/`translateY`, at every breakpoint. A number is still rem.
- **Raw CSS colours on `Background`, `ParticleFx`, the charts and the gauges painted
  nothing.** `ColorValue` takes `#fff`, `rgb(...)` or `var(...)`, but they were
  wrapped as `var(--#fff)`. They now pass through as written; tokens resolve as before.
- **`DatePicker` ignored `defaultDate`.** It is now the starting selection and month
  when there is no `value`.
- **`NumberInput` and `DateInput` passed the native `defaultValue` to an input that
  also had a `value`**: React warned and the default never showed. `NumberInput`
  takes `defaultValue` as a number (a string is parsed), `DateInput` as a `Date`.
- **`DateInput` could not be cleared from outside.** Setting `value` back to
  `undefined` now empties the field.
- **`Input` and `Textarea` ran `validate` only on a controlled `value`.** An
  uncontrolled field now validates what was typed.
- **`EmojiPickerDropdown` closed after a pick only when `open` was controlled.**
- **`Text`, `Heading` and `Flex` logged prop-misuse warnings on every render in
  production.** They now warn outside production only.
- **`Textarea` ignored `error` and dropped the caller's `aria-describedby`.** `error`
  now marks it invalid and draws the error state, as it does on `Input`, and a
  description passed in is kept ahead of the error message.
- **A `Form` nested in another `Form` reset the size** the outer one set; it now
  inherits it unless it sets its own.

- **AI harness: size props are rem.** A number on `width`, `height`, `minWidth` or
  `minHeight` is rem, but models write it as pixels, so `width={32} height={32}` around an
  icon renders a 512 px box. The 2.1.0 benchmark traced most of its lowest-polish pages to
  this. A new `size.rem` gotcha is in every task bundle, `rules.compact.md` shows the
  token string (`width="32"`, 32 px) to write instead, and `validate-ai-code` reports an
  icon, avatar or label box sized with a repeated pixel-like number.
- **Leaving a breakpoint restores the base value it overrode.** `ClientFlex` and
  `ClientGrid` cleared each inline value a breakpoint object had written, so
  `<Flex maxWidth={40} m={{ maxWidth: 20 }}>` lost its 40rem on the way back up; they now
  put back whatever inline value the breakpoint wrote over.
- **A translate prop survives a component's own `transform`.** `TiltFx`, `FlipFx`, `Arrow`
  and `CursorCard` wrote a transform (tilt, flip, scale, cursor position) that replaced the
  `translate()` from `translateX`/`translateY`; the two are composed now.
- **`FadingLettersFx` forwards `ref`** to the `Text` it renders. It typed `ref` and
  dropped it on React 18.
- **Breakpoint borders apply.** `m={{ borderLeft: "brand-strong" }}` (and `border`, the
  other sides, `borderStyle`, `borderWidth`) type-checked, stayed on the server and drew
  nothing, as no border class has a breakpoint variant. They move the component to the
  client, which writes the colour, style and width inline at that breakpoint.
- **`Fade` honours `blur` outside pattern mode.** It blurred at a fixed 0.5rem unless
  `pattern.display` was on.

## [2.1.0] — 2026-10-15

2.1.0 is `2.1.0-rc.0` (below) plus the changes listed here. It is a
minor release: additive only, nothing removed or renamed.

### Added

- **`Schema` takes `as="aboutPage"` and `as="creativeWork"`**, which emit
  schema.org `AboutPage` and `CreativeWork`, for about pages and portfolio
  work. Thanks @timtorres (#162).
- **Localized month and weekday names in the date components.** `DatePicker`,
  `DateRangePicker`, `DateInput` and `DateRangeInput` take `locale`, a BCP 47
  tag such as `"de"` or `"pt-BR"`. The month menu, the calendar heading, the
  grid's accessible name and the weekday headers use the platform's `Intl`
  names for it (month names start with a capital), and the two input fields
  write their dates in it. Without `locale`, or with a tag `Intl` does not
  accept, everything stays in English as before. Weeks still start on Sunday.

### Changed

- **The harness costs an agent about a third less to read.** In the
  2.1.0-rc.0 benchmark, agents opened the 131 KB `spec.json` in 50 of 60
  runs, to look up a type a component slice named but didn't define. Each
  slice now carries the types it reaches under `types`, and slices point at
  the new `tokens.json` and `functions.json` instead of the spec; with that
  change agents opened `spec.json` in 3 of 60 runs. `catalog.json` keeps only
  each component's purpose, import path and warnings (40 KB → 22 KB); tags
  and pairings moved to the slices.
- **One file per task.** `ai/bundles/{id}.json` holds the task with every
  slice, type, mixin and gotcha it names, so an agent reads one file instead
  of a dozen slices, each of which it re-sends on every later turn.
- **Rules and gotchas for the type errors agents make most:** responsive
  props only on `Flex`/`Row`/`Column`/`Grid`, no `baseline` alignment, the
  spacing tokens, no `span` or `type` on layout, a native `<form>` around a
  `Column`, `checked` (not `isChecked`) on `Checkbox`/`Switch`/`RadioButton`,
  and no `RevealFx` on headlines, prices or KPIs.

### Fixed

- **`ColorInput` with `supportAlpha` shows the colour as hex**, with the
  opacity after it below 100% (`#31174d 77%`), instead of an `rgba()` string
  that came out as `rgba(49, 23, 77, 0, 77)` for any opacity below 100%. The
  value it reports through `onChange` is unchanged. Thanks to @JExcellence
  (#140).

## [2.1.0-rc.0] — 2026-10-13

2.1 is a minor release: additive only, nothing removed or renamed. The plan
and its checklist are in [ROADMAP.md](ROADMAP.md).

### Added

- **`List` takes `start`**, the first item's number on a numbered list
  (`<List as="ol" start={4}>`). It goes to the `ol` element's own `start`
  attribute and is ignored on `ul`; before, a numbered list could only count
  from 1.
- **`Tabs`, `TabList`, `Tab` and `TabPanel`.** Horizontal or vertical tabs
  matched by `value`, with `tablist`/`tab`/`tabpanel` roles, `aria-selected`,
  and `aria-controls` and `aria-labelledby` when the panel is mounted. Arrow
  keys and Home/End move focus, with one tab in the Tab order. Activation is
  `automatic` or `manual`, controlled or uncontrolled; `keepMounted` keeps
  hidden panels alive.
- **`Drawer`.** A modal sheet from any edge (`side`, `size`) on Dialog's
  pieces: portal, scroll lock, focus trap and an inert page behind. Escape,
  an overlay click or the close button call `onClose`; focus goes in on open
  and back on close. `flush` keeps the title for screen readers only.
- **`VisuallyHidden`.** Content for screen readers only; `focusable` makes
  it a skip link that appears on focus.
- **`Breadcrumbs`.** A `nav` landmark with an ordered list, `aria-current`
  on the last item, separators hidden from assistive tech, links through the
  adapter, and `maxItems` collapsing the middle behind a button.
- **`RadioGroup`.** One choice from a set of radios as a single field: a
  `radiogroup` named by `label` (or `aria-label`) and described by
  `description`. Controlled with `value`/`onChange(value)` or uncontrolled
  with `defaultValue`; `name` submits the selected value. Only the selected
  radio is in the Tab order; the arrow keys move focus and selection, wrapping
  and skipping disabled radios. Takes `options`, or `RadioButton` children in
  any layout, plus `disabled` and `orientation`.
- **`RangeSlider`.** Two thumbs selecting a `[start, end]` range. Each thumb
  is a `slider` named "Minimum" and "Maximum" (`thumbLabels`) and bounded by
  the other, so they never cross; `minDistance` keeps them apart.
  `formatValue` drives the readout and `aria-valuetext`. Arrows, Page Up/Down,
  Home/End and pointer drag move a thumb; `name` submits both values.
  Controlled or uncontrolled.
- **`Slider` works uncontrolled.** `defaultValue` starts it (falling back to
  `min`); `value` and `onChange` are optional.
- **`onToggle` receives the new state.** `Checkbox`, `RadioButton` and
  `Switch` call `onToggle(checked)`, so a setter can go straight in;
  callbacks that take no argument still compile.
- **Uncontrolled `Switch` and `TagInput`.** Leave out `checked` or `value` and
  the component keeps its own state, starting from `defaultChecked` or
  `defaultValue`. `Checkbox` and `RadioButton` take `defaultChecked` too.
- **`Dialog` takes `showClose`**, the name `Drawer` uses.
- **Refs in the types** of `Checkbox`, `RadioButton`, `Switch`, `Dialog`,
  `Skeleton` and `InteractiveDetails`; `ChipProps` is exported and `Chip`'s
  ref typed.
- **`Pagination`.** Previous/next, `boundaries` and `siblings` pages, an
  ellipsis for each run left out, and optional first/last buttons
  (`showFirstLast`). A `nav` landmark of real buttons with
  `aria-current="page"` and a fixed item count, so it never changes width.
  `page`/`onChange` or `defaultPage`; `total` pages, or `count` plus
  `perPage`; an optional per-page select (`perPageOptions`); `labels`
  translates it. `Table` draws its page buttons with it.
- **`DataTable`.** Typed rows from column definitions (`key`, `header`,
  `cell`, `sortable`, `sort`, `align`, `width`): sortable header buttons with
  `aria-sort`, a checkbox selection column with a mixed-state select-all,
  client-side or server-side (`count`/`total`) pagination through
  `Pagination`, an `emptyState` slot, and skeleton rows with `aria-busy` while
  `loading`. Sorting, selection and page each work controlled or
  uncontrolled.
- **`useHotkeys` and `KeyTip`.** `useHotkeys("mod+k", fn)` takes combos,
  alternatives and sequences with exact modifiers, skips text fields,
  selects and contenteditable unless `allowWhileTyping`, and is safe on the
  server. `KeyTip` draws a combo as `Kbd` keycaps: ⌘ on Apple platforms,
  Ctrl elsewhere, spelled out for screen readers.
- **`@once-ui-system/core/mdx`: one component map for MDX content.**
  `mdxComponents` and `createMdxComponents(overrides)` render Markdown
  through Once UI for `next-mdx-remote` (RSC included) and `@next/mdx`:
  headings get an id and a keyboard-reachable link to themselves, links go
  through `SmartLink`, images through `Media`, fenced code through
  `CodeBlock`, GFM tables through `Table`, and the common components are
  available as tags. Each override is typed against the props MDX passes, so
  a map needs no casts. A subpath of its own, because it renders code through
  `/code`.
- **Ready-made OG route handlers with SSRF protection.**
  `@once-ui-system/core/next` exports `createOgFetchRoute()` and
  `createOgProxyRoute()`, each returning `{ GET }`, so
  `app/api/og/fetch/route.ts` and `app/api/og/proxy/route.ts` are two lines.
  They answer exactly what `OgCard` and `useOgData` request.
- **OG route paths are configurable.** `OgRoutesProvider` tells `OgCard` and
  `useOgData` where the routes live; `Meta.generate` takes `ogRoutes`. The
  default paths are unchanged.
- **New options on `handleOGFetch` and `handleOGProxy`:** `blockedDomains`,
  `isAllowed`, `allowHttp`, `maxBytes`, `maxRedirects`, `cacheControl`,
  `sameOrigin`, `allowedContentTypes`, `favicon`, and
  `DEFAULT_OG_IMAGE_TYPES`.
- **`defineConfig`: the config reaches the providers as written.** It checks
  values and misspelt keys in `style`, `dataStyle` and `fonts` and keeps
  literal types, so the sections spread straight into `ThemeProvider`,
  `DataThemeProvider` and `ThemeInit` with no casts or renamed keys. Also on
  the dependency-free `@once-ui-system/core/config` entry. The 2.0
  `ThemeInit` shape still compiles. New types: `OnceUIConfig` and its
  sections.
- **A seed colour for custom schemes, with no flash.** `brandSeed`,
  `accentSeed` and `neutralSeed` generate the whole scheme; `ThemeInit`
  renders it on the server and `ThemeProvider` follows changes on the client.
  `customSchemeProperties()` exposes the same values. The rendered rule is
  scoped to `html:root`, so it wins over a static palette an app sets on
  `:root`.
- **`StylePanel` speaks your language.** `labels` translates every string the
  panel shows or announces: group titles, row labels, option names, and the
  swatches' accessible names, built by functions so a translation can order
  its words. It reaches composed parts through `StylePanel.Root`, and a row's
  own `label` still wins. `ThemeSwitcher`, `ColorInput` and `Scroller` take
  `labels` for their built-in names too, so the panel's scroll buttons are
  translated with the rest of it.
- **`StylePanel` fits a narrow sidebar.** `stacked` puts each row's label above
  its control, and the option rows take the whole row and drop a button size. A row's own layout
  props still win, including on a row with a custom colour. Where swatches or
  options still overflow, the chosen one is scrolled into view, clear of the
  scroll buttons.
- **A custom colour on `StylePanel`'s Brand and Accent rows.** `customColors`
  (or `custom` on `StylePanel.Brand` and `StylePanel.Accent`) adds a swatch
  for a colour of your own and a field to pick it, reported as `brandSeed` or
  `accentSeed` through `onChange`. Controlled mode only; render the seed with
  `ThemeInit` and `ThemeProvider` for a first paint in that colour.
- **`ThemeSwitcher` can be controlled.** With `value`, it shows that theme and
  reports a choice through `onChange` without setting or storing it.
- **Root font size per device and the interactive cursor.** `desktopSize`,
  `tabletSize`, `mobileSize` and `cursorInteractive` set the attributes
  `tokens.css` always styled. No defaults, so output is unchanged unless set.
- **`--brand-color-strong`, `--brand-color-medium` and `--brand-color-weak`:**
  the brand hue under every solid style. `--brand-solid-*` follows the solid
  style and is neutral under `solid="contrast"`; these tokens are for
  anything that must stay brand-coloured, like illustrations and effects.
- **`Grid` fits as many columns as there is room for.** `minColumnWidth`
  takes the same values as `minWidth` and renders on the server, replacing
  hand-written `repeat(auto-fit, minmax(…))` styles.
- **Effects without a `style` object.** `userSelect`, `blendMode`, `blur` and
  `backdropBlur` are classes, so `Flex` and `Grid` stay server components.
  `transform` stays in `style` by design.
- **An app-shell header height.** The `--header-height` token (56px by
  default) and `height`, `minHeight` or `maxHeight="below-header"` replace
  hand-written `calc(100dvh - …)`.
- **Typed theme props for a subtree.** `theme`, `themeBorder`, `themeSolid`
  and `themeSurface` on `Flex` and `Grid` write the matching `data-*`
  attributes, checked against ThemeProvider's values.
- **`addToast` returns the toast's id**, for `removeToast(id)`, and each
  toast takes a `duration` (6000 ms by default; `Infinity` keeps it until
  closed). The countdown pauses while the toast is hovered or focused.
- **`ContextMenu`'s `contents` prop:** the wrapper adds no box
  (`display: contents`), so positioned and grid or flex children keep their
  own layout.
- **`once-ui-validate-ai-code` checks the Next.js adapter.** In a Next.js
  app, `LayoutProvider` from the package root renders links and images as
  plain `<a>` and `<img>`; the new `LayoutProvider.next` rule flags it and
  `--fix` moves the import to `@once-ui-system/core/next`.
- **`once-ui-init-agent` writes `CLAUDE.md`** alongside `AGENTS.md` and the
  Cursor rule, and points Next.js apps at `/next`.
- **Harness:** slices for `ThemeInit`, `Meta`, `FocusTrap`, `ScrollLock`,
  `MediaAudioPlayer` and `MediaVideoPlayer`; `list-page` and `editor` task
  bundles.
- **The harness knows 2.1's entry points.** `spec.json` lists hooks,
  functions and constants (`useHotkeys`, `defineConfig`, `mdxComponents`,
  `createMdxComponents`, `createOgFetchRoute`, `createOgProxyRoute`…) under
  `functions`, each with its signature and `importFrom`; `manifest.json`'s
  `imports` lists every entry point with its peer, exports and types. The
  `Mdx*` elements and `/next`'s `LayoutProvider` have slices.
- **Harness:** a `docs-page` task bundle; vertical `Tabs` in the settings
  example; a `Drawer` for mobile nav in the app-shell recipe; "fixed in 2.1"
  gotchas for Toast, NumberInput, Select, Button triggers and ContextMenu.
- **The harness costs an agent less to read.** `catalog.json`, which every
  agent loads first, now carries `iconNames`, and the rules point there. An
  agent used to open all of `spec.json` (about 37k tokens) to find an icon
  name: in a benchmark pilot that was most of what it read. `spec.json`
  keeps the same list.
- **The harness knows the providers.** `ThemeProvider`, `DataThemeProvider`,
  `ToastProvider`, `IconProvider`, `AdapterProvider` and `OgRoutesProvider`
  have slices and catalog entries, and `useToast`, `useTheme`, `useStyle`,
  `useDataTheme`, `useLayout`, `useIcons` and `useOgRoutes` are in `functions`.
- **The validator catches more of what the rules forbid.** `as IconName`
  casts (`Icon.cast`); a `Flex` with no direction, which is a `Row`; raw
  `data-theme`/`data-solid`/`data-border` where a typed prop exists
  (`theme.typedProps`); and hex paint in inline SVG (`color.svgPaint`).
  `--fix` now applies the `Flex` → `Row`/`Column` rename it reports, where
  the rewrite is safe, and writes typed theme props.
- **The agent example blocks are current and correct.** They had drifted
  from their docs copies, and carried bugs an agent would copy: Waitlist1's
  email check rejected any address containing an "s", Productivity1's
  divider never painted, Header1's 20 menu items all used the placeholder
  icon, Dashboard1 cast 12 icon names, Roadmap1's status dots had no colour,
  and 19 `any` types. Every block in `ai/examples/blocks` is in the manifest.
- **The validator names a 2.x prop for its 1.x one.** `api.renamed` reports
  `isOpen`, `isChecked`, SegmentedControl's `selected`/`onToggle`, Tag's
  `variant` and the other names 2.0 renamed (the codemod's table, minus names
  2.x reuses). TypeScript reports them as a missing prop or, for `onToggle`, a
  `ToggleEvent` mismatch, without mentioning the rename.
- **`Text` and `Heading` take a ref**, typed to the element `as` renders
  (`HTMLLIElement` for `as="li"`); they stay generic over `as`. `ListItem`,
  `ShineFx` and `TypeFx` pass theirs on, which they dropped.
- **`DateRangePicker` takes `autoFocus`**, which focuses its first
  calendar's start day.
- **`IconButton` takes `ariaLabel`**, like the other components that take
  one; a native `aria-label` wins over it.
- **`InteractiveDetails` takes `labelId` and `descriptionId`**: ids on the
  label text and the description text alone, so a control can be named by
  its label without its description or help button.

### Changed

- **A themed logo is one `Logo`.** The agent rules, a gotcha and the
  validator's `Logo.themes` rule now teach `<Logo wordmark={{ light, dark }}>`
  (and `icon`, the same way) instead of a `dark` and a `light` copy, and the
  examples and docs blocks use it. Two copies doubled the elements, left two
  places to keep in sync and put a hidden link in every focus order; About4
  and About5 even drew both logos in the light theme. `dark` and `light` stay
  for a logo meant for one theme only.
- **The OG handlers only reach public addresses, and connect to the address
  they checked.** Every redirect is checked again; fetch reads HTML only and
  the proxy passes raster images only (SVG is opt-in); size and time limits
  apply; status codes are specific (400, 413, 415, 502, 504); `image` and
  `faviconUrl` come back as absolute URLs; `http://` is refused unless
  `allowHttp` is set.
- **Sass is no longer needed to use Once UI.** Component styles ship
  precompiled: `dist/` carries a `.module.css` beside every `.module.scss`,
  and components import the CSS. Any bundler that handles CSS modules works
  with no setup: Next.js (webpack and Turbopack), Vite, Remotion without
  `@remotion/enable-scss`, Storybook. The CSS is what your Sass produced
  before, so pages render the same and your imports don't change. `sass`
  stays an optional peer; uninstall it if nothing else uses it. Generated
  class names may change (Turbopack drops `-scss-module` from the prefix);
  they were never stable. This updates the 2.0.0 note "A bundler is
  required": a bundler still is, Sass is not.
- **Twelve components render as server components:** `Line`, `Banner`,
  `List`, `ListItem`, `InlineCode`, `Skeleton`, `ProgressBar`, `Timeline`,
  `Badge`, `Tag`, `Avatar` and `User` (and `BlockQuote`, above). Imports are
  unchanged.
- **`sideEffects`:** bundlers can drop unused components; stylesheets are
  kept. The tarball no longer carries a `dist/package.json`, which hid the
  field from everything in `dist`.
- **`sharp` is no longer an optional peer.** No source file imports it, and
  Next.js installs it itself.
- **`@once-ui-system/core/next`'s index is no longer a client module.** The
  adapters keep `"use client"` in their own file; imports don't change.
- **`Select`'s field has role `combobox`** (it was a `textbox`), and options
  no longer take DOM focus. Tests that find the field by role `textbox`
  should look for `combobox`.
- **`DateInput`'s and `DateRangeInput`'s fields have role `combobox`** (it
  was `textbox`), and focusing them with Tab no longer opens the picker;
  click, Enter, Space or ArrowDown does. `DateRangeInput`'s fields are named
  by `startLabel` and `endLabel`.
- **`ContextMenu`'s `placement` default is declared as `"bottom-start"`**,
  where the menu always opened; the declared `"bottom-end"` was never
  applied.
- **A `DatePicker` given `currentMonth`, `currentYear` and `onMonthChange`
  keeps that month** when `value` changes, and its grid is named after the
  month shown ("January 2026") instead of "Calendar".
- **`Table`'s page buttons are `Pagination`:** first/previous/next/last and
  ellipsis ranges replace the three-button window, which never showed the
  current page near the end. Its props, page-size select and "x / y" text
  are unchanged.
- **`Slider`'s `defaultValue` is typed `number`.** It was inherited from the
  input's attributes (`string | number | readonly string[]`) and did nothing;
  it now sets the starting value, so it takes what `value` takes.
- **Non-danger toasts are polite `status` regions**, not assertive alerts.
- **A `multiple` `Select` stays open while you pick.**
- **`NeutralColor` accepts rose, mint and dusk, and `BorderStyle` accepts
  sharp.** The CSS already shipped all four. Code that checks one of these
  values against a narrower `as const` list (`list.includes(value)`) needs
  the new member or a wider list type.
- **Charts type `data-viz-style` as `DataStyle | (string & {})`** instead of
  `string`: autocomplete without narrowing.

### Deprecated

Each keeps working until 3.0.

- **`Dialog`'s `hideClose`:** use `showClose={false}`.
- **`BaseBreakpointProps`:** use `FlexBreakpointProps`, `GridBreakpointProps`
  or `TextBreakpointProps`.
- **`CodeBlock`'s root `highlight`:** set it on each `codes` entry.
- **`Modal`: prefer `Dialog`** (a note, not a deprecation: Dialog has no
  `backdrop` slot or full-height sheet yet). The docs of the overlapping
  scrollers, Badge/Tag/Chip and Tooltip/HoverCard/InfoTip say which to use
  for what.

### Fixed

- **The default border is `neutral-alpha-weak`.** A bare `border` (and
  `borderTop`, `borderX`, …) draws `--default-border`, which an app sets in
  its custom CSS. 2.0 set its default to `neutral-weak` by accident; it is
  now the translucent `neutral-alpha-weak`, the border the design language
  uses most. An app that sets `--default-border` itself sees no
  change. To keep 2.0's solid border, set
  `--default-border: var(--neutral-border-weak)`. The validator's
  `border.default` rule, the gotcha and the agent rules name
  `neutral-alpha-weak` as the default.
- **Components that drew `neutral-alpha-weak` borders draw the default
  border**, so they follow an app's `--default-border`: `CodeBlock`,
  `InfoTip`, `Kbar`, `MegaMenu`, `OgCard`, `ProgressBar`, `Setting`/
  `SettingGroup`, `SplitView`, `ThemeSwitcher` and `ChartHeader`. With the
  default token nothing changes; an app that sets the token to another
  colour sees these borders take it too.
- **A controlled `StylePanel` changed the page's theme.** With `value` and
  `onChange`, the Theme row still set the theme through `ThemeProvider` and
  stored it, and ignored `value.theme`. It now shows `value.theme` (unset
  reads as `"system"`) and reports a choice as `{ theme }`, like every other
  row.
- **`StylePanel` swatches respond to Enter and Space**, not only to a click.
- **A `className` on a `StylePanel` row replaced the row's own**, which took
  its divider with it. The two are joined now.
- **`SegmentedControl` when its options overflow.** The selected option is
  scrolled into view at mount and on every change, instead of starting under
  the Next button; only the strip scrolls, never the page. The border goes
  round all the options rather than stopping at the edge of the strip. And
  `role="tablist"` (with `aria-label` and the other naming props) is on the
  row of tabs, not on the `Scroller` around it, which also holds the scroll
  buttons that a tablist may not own.
- **`Scroller` and `SegmentedControl` forward their refs.** Both took a `ref`
  and dropped it.
- **`DatePicker`'s arrow keys start from a day focused as the grid appears.**
  A day that took focus after the grid reached the page but before its
  focus tracking attached, such as a quick Tab as the picker opens, was not
  recorded, so ArrowDown went to the 7th rather than a week after that day.
- **Focus traps skip what Tab cannot reach.** `Drawer`, `Modal`, `Dialog`
  and the other focus traps counted elements under `display: none` and
  disabled controls. A logo drawn once per theme, with the other theme's
  copy hidden, became the trap's first element, so focus went nowhere on
  open and Tab did not wrap.
- **Escape closes the top layer only.** `Kbar` opened from a `Drawer`,
  `Dialog` or `Modal` closed both on one Escape. The palette now handles
  its Escape first and marks it handled; `FocusTrap`, `Dialog` and `Modal`,
  like `Drawer` already, leave an Escape something inside has handled.
- **`validate-ai-code` checks every file it is given**, not only the first:
  `validate-ai-code a.tsx b.tsx` silently skipped `b.tsx`.
- **A single `Select` shows each option's `prefix`.** It overwrote the
  prefix with the check-mark slot a multiple Select uses, so a swatch or icon
  set on an option never showed; a multiple Select now shows it after the
  check mark.
- **`OgCard`'s favicon loads through the OG proxy, like its image.** It
  loaded straight from the host the page named: from the visitor's browser
  with a plain `<img>`, and not at all through `next/image` unless that host
  was in `remotePatterns`.
- **`MobileMegaMenu`'s links are links.** Its sections drew each link with
  `Option`, a listbox option, so they rendered as `<a role="option">` with no
  listbox around them: invalid ARIA, and not links to assistive tech.
- **`SplitView`'s handle shows.** It filled the width of a gutter whose own
  padding left it zero wide, so only the handle's 2px border drew and its
  fill never did, not even while dragging. It is a 4px pill now, in both
  orientations.
- **The 2.0 codemod moves inline `type` imports.** `import { type ChartMode,
  DataThemeProvider } from "@once-ui-system/core"` kept `ChartMode` on the
  root, where it no longer resolves; it now moves to `/data` like the other
  forms.
- **`Switch` is one named, focusable control.** `role="switch"` sat on a
  wrapper that couldn't take focus, so focus landed on an unnamed element,
  and the `ariaLabel` default ("Toggle switch") overrode the visible label.
  The focused thumb is now the switch, named by its label; `aria-label` or
  `ariaLabel` name it only when there is no label.
- **`Checkbox` and `RadioButton` expose one control.** The hidden input that
  submits the value was a second, unlabelled control for assistive tech; it
  is hidden from it now, and the visible control is named by its label alone
  (not its description and help button). `Checkbox` now submits its `name`
  and `value` with a form, which it never did.
- **`Modal` traps and restores focus.** Focus moves into it on open, Tab and
  Shift+Tab cycle inside it, and focus returns to the opener on close. It is
  labelled by its title and forwards its ref to the dialog element.
- **`Kbar` is a dialog with a combobox and a listbox.** Focus stays in the
  search while the arrow keys move the active option, results are grouped by
  section, and focus returns to the opener on close. Spaces can be typed in
  the search again; its scroll lock swallowed them.
- **`Table`'s sortable headers are buttons with `aria-sort`.** They were
  clickable `<th>` cells, unreachable by keyboard; the header content is now
  a button (reachable by Tab, operable with Enter and Space), and the sorted
  column announces its direction.
- **`InfoTip` is reachable by keyboard, and hover content closes on Escape.**
  The icon is a named tab stop whose tip opens on focus and describes it;
  `HoverCard` and every hover tooltip close on Escape without moving the
  pointer (WCAG 1.4.13).
- **`SegmentedControl` no longer points `aria-controls` at panels that don't
  exist.** A value you pass still applies.
- **`IconButton` is never named after its icon key** (or "[object Object]"
  for a tooltip that isn't a string). Its name comes from `aria-label`, then
  `ariaLabel`, then a string `tooltip`; an unnamed one warns in development.
- **A native `aria-label` reaches the element it names** on `Spinner`,
  `Scrubber` and `Switch`, instead of an outer wrapper. `StatusIndicator` is
  `role="img"`, so its label is announced at all.
- **`Slider`'s `label` names it.** It was plain text, so a Slider with only a
  label had no accessible name; an explicit `aria-label` still wins.
- **A disabled `OTPInput` disables its fields**, which stayed focusable and
  editable to assistive tech.
- **`Chip` keeps its own styling when given a `className`.**
- **`ColorInput` and `DateRangePicker` forward their refs.**
- **Charts call their hooks on every render.** An empty `ChartHeader`
  returned before its hooks, so a header that went empty and came back lost
  its state and left its Escape listener on `document`. `Legend`, `Swatch`,
  `LinearGradient` and `RadialGradient` read the data theme in a default
  parameter. Rendered output is unchanged.

- **A toast no longer re-runs consumer effects.** `useToast()` returns
  stable callbacks, so an effect that depends on `addToast` runs once.
- **`NumberInput` follows its `value` prop** after mount, without rewriting
  what the user is typing ("-", "1.", "05").
- **`Select` closes on pick and stays closed.** Focus returning to the field
  no longer reopens it.
- **A `Button` or `IconButton` trigger is reachable by keyboard.** As a
  `DropdownWrapper` trigger it renders a real button with `aria-haspopup` and
  `aria-expanded`, and the wrapper no longer nests a `role="button"` around
  it. A disabled trigger no longer opens its dropdown.
- **`ContextMenu` is a real menu.** `menu` and `menuitem` roles; arrow keys
  skip disabled items and wrap; Home and End; Escape closes it and returns
  focus; near the right or bottom edge it opens towards the screen.
- **A responsive `Grid` renders on the server.** Any breakpoint prop used to
  switch it to the client and require a `LayoutProvider`, and breakpoint
  spacing on Grid did nothing.
- **`Chip`'s remove button sits beside the chip's control, not inside it.**
  It was nested in the chip's `role="button"`, and Enter on it clicked the
  chip. A removable chip is now a box holding both, with the same look;
  `aria-*` props name the chip's control. `ref` is typed and `ChipProps` is
  exported.
- **`TagInput` names each remove button after its tag** ("Remove tag
  react"), and its field no longer claims a listbox popup (`aria-haspopup`,
  `aria-expanded`).
- **`OTPInput`'s field ids are unique per instance**, and its error state is
  announced: each field is invalid and described by the message.
- **`Input` is invalid when given `error`**, not only `errorMessage`. It
  points `aria-describedby` at its message only when the message renders, and
  keeps the caller's own.
- **`ColorInput` follows its `value` prop** after mount.
- **`NavIcon` is a button:** named "Menu" unless given `aria-label`, pressed
  with Enter and Space, with `aria-expanded` following `active`.
- **`HeadingLink`'s link is reachable by keyboard and works without a
  `ToastProvider`.** It is a real link to the section, shared with the `/mdx`
  headings, and copies the URL (with a toast when there is a provider).
- **Links run their `onClick`.** `Button`, `IconButton`, `ToggleButton`,
  `SmartLink` and `Option` with an `href` dropped it, and `MobileMegaMenu`'s
  links never closed the menu. If a component gets an `href` and an
  `onClick` meant only for when there is no `href`, pass `onClick` only in
  that case: it now runs on the link too.
- **`Media`'s `figcaption` is inside its `figure`.** Layout is unchanged.
- **`BlockQuote` can hold paragraphs** (its content was a `span`), and it
  renders as a server component.
- **An uncontrolled `Checkbox` or `RadioButton` with an `onToggle` changes on
  screen**, and `defaultChecked` is honoured; both were ignored.
- **Docs: icons that rendered nothing.** The docs' icon library is
  type-checked, so an unregistered name fails to compile; the names the
  blocks and pages used are registered or corrected, and Footer3's social
  buttons link again.
- **Docs: proxied OG images on Next 16** (`images.localPatterns`), and the
  docs render their pages through `createMdxComponents`.
- **`Select` is an ARIA combobox.** The field is `role="combobox"` and keeps
  focus; it controls one named listbox and points at the active option with
  `aria-activedescendant`. Arrow keys, Home and End move the active option
  and skip disabled ones; Tab closes the list and moves on instead of being
  trapped. A searchable Select's query field is a combobox with
  `aria-autocomplete="list"`. No more `role="button"` wrappers or nested
  listboxes.
- **`DropdownWrapper` lists are one listbox.** The panel no longer nests a
  second one, and a `Button` or `IconButton` trigger is never wrapped in
  `role="button"`, on the server either.
- **`ContextMenu` applies `fillWidth` and `placement`.** `fillWidth` fills
  the width of the region that opens the menu; `placement` is measured from
  the pointer and flips at the screen edges.
- **`DatePicker`'s calendar is a real grid:** rows of gridcells under named
  column headers, one Tab stop, and arrow keys that start from the selected
  day and stay in their own calendar. Its month and year triggers are no
  longer nested in another control.
- **A `dual` `DateRangePicker` shows two consecutive months**, including for
  a range inside one month, and marks the range's ends in whichever calendar
  shows them.
- **`DateInput` and `DateRangeInput` are comboboxes that open a dialog.**
  The field is no longer nested in `role="button"` wrappers: it has
  `aria-haspopup="dialog"`, `aria-expanded` and `aria-controls`, and the
  picker is a dialog named after the field. Click, Enter, Space or ArrowDown
  opens it with focus on the selected day; Escape or a pick returns focus to
  the field. `DateRangeInput` forwards its ref.
- **`DatePicker` no longer takes focus by itself.** It focused its selected
  day on mount and on month changes; now only `autoFocus` (as `DateInput`
  uses it) moves focus in.
- **A `dual` `DateRangePicker`'s month and year lists move both
  calendars.**
- **`DropdownWrapper` lists are named after their trigger** ("Sort by"),
  not "Dropdown options".
- **`Grid inline` renders an inline grid.** `.display-inline-grid` had no
  rule, so the grid stayed a block.
- **`translateX`/`translateY` read spacing tokens** on `Flex`, `Grid`,
  `Text` and `Heading`: `translateY="16"` wrote no transform. A number is
  still rem and a CSS unit is written as given.
- **A responsive `Grid` applies a breakpoint `width`, size or numeric
  spacing**, as `Flex` does; a t-shirt `maxWidth` in a breakpoint object now
  applies on both.
- **`Grid`'s `rows` sets the rows.** It had no class and reached the DOM as
  a `rows` attribute; it is now a class at the base and every breakpoint,
  like `columns`, and renders on the server.
- **`Text` and `Heading` apply their display props.** `pointerEvents`,
  `overflow`, `position`, `zIndex`, `gap`, offsets and
  `translateX`/`translateY` reached the DOM as attributes; they are classes or
  inline values now, as on `Flex`. `inline`, `hide`, `dark` and `light` no
  longer leak, and `opacity={0}` and `zIndex={0}` apply.
- **The `72` spacing step works as a size.** `width="72"` and the other size
  props (`minColumnWidth` and `MasonryGrid`'s `gap` included) rendered
  nothing; every size reads one list of the scale now.
- **`Flex` breakpoint offsets.** `m={{ top: "16" }}` writes `.m-top-16`; a rem
  or CSS-unit offset at a breakpoint is applied inline on `Flex` and `Grid`
  (on the client, under the `LayoutProvider` every app already has).
- **`overflow="clip"` and `"visible"` apply.** They type-checked but had no
  class behind them. An `xl` overflow on `Flex` now applies at `xl` widths.
- **The validator's icon check runs.** It read a field the spec never wrote;
  it now reads `spec.iconNames`, checks only props typed `IconName`, and
  accepts names an app registers.
- **Validator false positives** on a `Flex` that changes direction at a
  breakpoint, multiplier `speed` props, `Card` with spread props, and
  file-wide `position` and `zIndex` matches.
- **`catalog.json` purposes** read "X component" for every entry; each has a
  written purpose again, and a missing one fails the build's tests.
- **`once-ui-init-agent` appends to an existing `AGENTS.md`** without
  `--force`.
- **The docs' `ThemeInit` example set the chart mode from the chart variant**,
  which matched no style; `dataStyle` now passes `mode`.
- **Docs:** stylesheet imports, the dependency list, breakpoints,
  `LayoutProvider` from `/next`, and broken links.

### Internal

- **The AI spec builds on Windows.** The generator compared TypeScript's
  forward-slash file names with a backslash `src` path, so on Windows no file
  counted as the package's own and `pnpm build` (and so `npm publish`) wrote
  an `ai/spec.json` with no `types`, which silenced the validator's checks that
  read them.
- **Tests pass on a Windows checkout.** A `.gitattributes` checks text files
  out with LF on every platform, where Git for Windows' `core.autocrlf` wrote
  CRLF and the tests that read generated stylesheets and token snapshots
  failed; the `sideEffects` test matches `src/test/` with either separator.
- **CI on every pull request.** GitHub Actions builds, typechecks and tests
  the package on each pull request and push to `main`, builds the docs app
  against it (which prerenders every component page on the server), and runs
  `check:package` as an advisory step.
- **A lint no-regression gate.** `pnpm lint:gate` fails when Biome reports
  more errors than `lint-baseline.json` records. The count only goes down:
  `--update` records a lower number and refuses a higher one. It stands at
  153, from 519 before 2.1: a mechanical format and import-order sweep
  (no behaviour change) took it to 173.
- **Accessibility assertions in tests.** `src/test/axe.ts` runs axe on a
  rendered tree; every component added or changed in 2.1 is tested with it.
- **The docs blocks use 2.x syntax and fit a phone.** 138 blocks drop
  props that restate defaults and use `fill`, `center`, `Row`/`Column` and
  typed theme props, with no visible change; ten overflowed or overlapped at
  390px (Contact3/4, Cookie1/2, Careers3, Hero3, Hero12, Plans7, Header4 and
  the blocks built on it, Table1 and Dashboard1). Ten logos that did not
  exist (About5, Bento1, Bento2, Footer6, Testimonial8) show the Once UI
  wordmark as a placeholder, and the AudioPlayer demo plays a one-minute
  loop instead of a missing file.
- **The build no longer downloads emoji data.** It used the committed
  `src/data/emoji-data.json` only when gemoji's moving `master` could not be
  fetched, so two builds minutes apart could differ, and `npm publish`
  (whose `prepack` builds) could ship a set no test had seen. The committed
  file is used as it is; `pnpm refresh-emoji-data` refetches it on purpose.

## [2.0.0] — 2026-09-25

Once UI 2.0 is on `latest`:

```bash
npm i @once-ui-system/core
```

2.0 is the release where Once UI becomes a system an AI can build with
correctly. One spec drives the docs, the `ai/` harness, the validator and the
codemod, so what an agent reads is what the package accepts. Utilities and
responsive classes are generated, and breakpoints are fixed, so CSS and
JavaScript agree on every width and a responsive `Flex` can be a server
component.

**Upgrading from 1.8.x.** [MIGRATING.md](MIGRATING.md) is the checklist, in the
order that keeps the app building: run the codemod, install the peers for the
subpaths you use, fix what the codemod reports, import `LayoutProvider` from
`@once-ui-system/core/next` in a Next app, check the browser floor (Chrome 111,
Safari 15.4, Firefox 113), drop custom breakpoints, and re-shape any
`ScrollContainer`. Most apps finish in the first two steps.

**What is in it.** 2.0.0 is `2.0.0-alpha.3` plus the entry below. The four
alpha entries that follow are the full record of what changed from 1.8.x and
why; read them together, oldest first. Two things are by design rather than
open questions:

- **A bundler is required.** Components import their own `.module.scss` files,
  so Once UI runs in apps built by a bundler that compiles Sass modules
  (Next.js, Vite and the like), as it always has. Plain Node `require`/`import`
  of the package is not supported.
- **`@once-ui-system/foundations` stays private.** Core inlines its SCSS and CSS
  at build time, so there is nothing extra to install.

### Added

- **`sizes` takes the `Media` shorthand everywhere it reaches `Media`.**
  `<Media sizes={1200}>` stands for `(max-width: 1200px) 100vw, 1200px`, but
  `Carousel` (its slides and `thumbnail.sizes`), `Swiper`, `OgCard`, `Book` and
  `MediaUpload` typed their `sizes` as `string` while passing it straight to
  `Media` — so the number worked at runtime and failed to type-check. They take
  `string | number` now, resolved by `Media` as before. The `ai/` harness lists
  the wider type, so an agent validating against the alpha.3 harness would
  reject the shorthand on these five.

## [2.0.0-alpha.3] — 2026-09-24

The fourth alpha preview, on the same **`alpha`** dist-tag. `npm install
@once-ui-system/core` still resolves the 1.8 line; asking for this one stays
deliberate:

```bash
npm i @once-ui-system/core@alpha
```

Classified as a pre-release of the 2.0 major. No prop, export or token is added,
removed or renamed; everything here is a fix, plus an internal import refactor
that leaves the public entry points as they were. Two fixes change rendered
output for code that already works around the old behaviour, which is worth
checking on upgrade: a titled `BarChart` no longer grows past its `height` (its
card is `height` tall, like the other charts, with the plot fitting under the
header), and a caller that padded a chart's `height` to make room for the
header will now get a taller plot rather than a clipped one.

The `ai/` harness is regenerated for the version; no component's props changed.

### Changed

- **Core's own files import from the file that defines a symbol, never from a
  barrel.** 195 imports across 160 files went through a directory `index.ts`
  (`"."`, `"../components"`, `"../../contexts"`…), so importing any one
  component pulled in every module that barrel re-exports. In a Next.js app
  that put all 130 client components on every page, the 150 KB emoji dataset
  among them. The public barrels are unchanged, and
  `import { Button } from "@once-ui-system/core"` works exactly as before. What
  this unlocks is per-component imports
  (`@once-ui-system/core/components/Button`), which now ship only what they
  name: on the Once UI site they cut the JavaScript every page loads from
  542 KB to 472 KB gzipped. A test fails if an internal barrel import comes
  back.

### Fixed

- **A chart's plot fits inside its card again.** `LineChart`, `BarChart`,
  `LineBarChart` and `PieChart` used `height` twice: as the card's height and
  as a `min-height` on the plot row under the header (added in 1.8.0). A chart
  with a title therefore asked for header + `height` inside a card that is
  `height` tall, and the plot hung past the card by the header's height —
  measured at 45px with a title and 65px with a description — clipped by its
  own `overflow: hidden`, with the axis labels and legend spilling onto
  whatever came next. `BarChart` grew instead, because its card used
  `minHeight`. `height` now sizes the card once, on all four, and the plot
  takes the height the header leaves.

- **Numeric `padding` and `margin` no longer vanish on the client.** `Flex`,
  `Grid`, `Text` and `Heading` wrote a number as the CSS shorthand next to the
  four longhands, leaving the unset longhands `undefined`. The server skips
  those, so server-rendered pages were fine. On the client React writes an
  undefined longhand as `''` after the shorthand, which clears it:
  `<Column padding={1}>` mounted in the browser had `style=""`, and a box that
  went from four numeric sides to one `padding` lost all of it on the update.
  Found in Aveiro's editor, where a block's spacing collapsed as soon as all
  four sides matched. Numbers are now written as the four sides, resolved
  side → axis → all, the same precedence as before. Tokens are unchanged:
  they are classes, not inline styles.

- **A clickable `Card` runs its handler once, and its label names the link.**
  `onClick` was set on both the card's button and the surface inside it, so
  a click on the content bubbled and ran the handler twice; a card that
  toggled its own `selected` state flipped and flipped back. The handler now
  sits on the focusable element only (through `onLinkClick` for an `href`
  card). `aria-label`, `aria-labelledby` and `aria-describedby` also went to
  the inner surface, leaving the link or button named by whatever text the
  card contained; they now land on the element that takes focus.

- **`FadingLettersFx` no longer stalls while the page is busy.** It animated
  `filter: blur()`, which browsers cannot hand to the compositor (a changing
  blur radius moves pixels), so the letters ran on the main thread and froze
  mid-blur whenever script ran during their entrance: hydration, a chunk
  loading, a WebGL context starting. The blur is now fixed, on two copies of
  each letter drawn with `::before` and `::after` from a `data-letter`
  attribute, and only `opacity` and `transform` animate, so the whole effect
  runs on the compositor. The look is the old curve, sampled: a heavy blur,
  a light one, then the sharp letter, on the same timings and delays. Each
  letter now wraps its character in an inner span; the copies are generated
  content, so the text is still in the DOM once.

- **A collapsed `ThemeSwitcher` no longer loads open and then snaps shut.**
  The server cannot know the visitor's theme, so the group used to render
  with every option showing and collapse on hydration. It now renders at its
  one-option size, invisible, and appears once the active option is in place,
  with the swap unanimated. Touch devices, which always show every option,
  are unchanged.

- **`ThemeSwitcher direction="column"` reserves the space it draws.** The
  anchor was a hard-coded 40px square, but the options are 32px `IconButton`s
  in a 1px border: 34px. The extra 6px pushed the control off-centre in its
  row. The anchor, and the caps the options open and close to, now follow
  the button size.

- **`MegaMenu` works from the keyboard.** A group with a dropdown and no
  `href` rendered its trigger as a `div`, so it was not in the tab order at
  all, and every panel opened on hover only. Those triggers are now buttons
  with `aria-expanded` and `aria-controls` that toggle on Enter or Space; a
  trigger that is also a link opens its panel on keyboard focus. Tab moves
  from an open trigger into its panel and on to the next trigger, Shift+Tab
  comes back, ArrowDown opens a panel and the arrows move within it, and
  Escape closes it and returns focus to the trigger. Pointer behaviour is
  unchanged.

## [2.0.0-alpha.2] — 2026-09-23

The third alpha preview, on the same **`alpha`** dist-tag. `npm install
@once-ui-system/core` still resolves the 1.8 line; asking for this one stays
deliberate:

```bash
npm i @once-ui-system/core@alpha
```

Classified as a pre-release of the 2.0 major. The `ScrollContainer` tile
defaults are removed rather than deprecated, which is a major-criteria change
("removing or renaming components, props, tokens, or CSS classes", and
"changing default behavior in ways that alter rendered output for existing
code") — it rides the 2.0 line rather than a minor, and existing carousels need
their shape passed in explicitly. Everything else here is additive or a fix.

Per the AI-consumer rule, `ai/manifest.json`, `ai/catalog.json` and
`ai/spec.json` are regenerated in this release: `ScrollContainer` gained six
props since alpha.1, so an agent validating against the previous harness would
have rejected all of them.

### Added

- **`ScrollContainer` moves a track instead of scrolling a box.** A scroll box
  cannot do any of the three things asked of a carousel: its contents are
  clipped at its own edge by definition, so no tile can peek past it; its
  scroll range has two hard ends, so there is nowhere for a wrap-around to go;
  and the browser owns the easing, so a drag can only set `scrollLeft` and
  hope. The track is now laid out once and moved with a transform, which
  removes all three limits at once and makes the motion a CSS transition the
  component controls.

  New with it: `infinite` continues past the last item into the first in the
  same direction, with no rewind and both controls always enabled; `markers`
  (`true`, `"top"` or `"bottom"`) shows how many items there are and which is
  in front, and jumps to one when pressed; `draggable` (on by default) has the
  track follow a mouse, pen or finger, claiming a gesture for one axis on its
  first movement so a vertical swipe still scrolls the page, and swallowing the
  click at the end of a drag so it does not also open the tile; `step` sets how
  many items a control press moves; and `clip` keeps everything inside the
  component's own box for callers who want the old edges back.

  **This changes existing carousels.** Tiles used to arrive with
  `aspectRatio="3/4"`, `border`, `radius="xl"` and a width range already set,
  so anything that was not a tall bordered portrait card had to override four
  properties before it could begin. A tile now contributes only what a track
  item cannot do without — refusing to shrink, and a `minWidth` floor so a
  carousel of fill-width content has something to fill. Shape and size come
  from the caller, through the same rest props that always landed on the tile.
  Because the browser is no longer doing the scrolling, a trackpad's horizontal
  gesture no longer moves the track, which is why drag is on by default and the
  controls are never hidden.

- **`ThemeSwitcher collapsed` can open downwards, with `direction="column"`.**
  The collapsed group grew sideways, in the flow of the layout, which works
  where it has room beside it and not where it has neighbours: the group
  widening pushes them along, and the option the pointer is resting on slides
  out from under it. In a header that is every time it opens.

  `direction="column"` splits the control into an anchor and a panel. The
  anchor is what the layout sees and stays the size of one option however many
  are showing; the panel is taken out of the flow and hung from the anchor, so
  it grows over the page instead of through the header. Measured in a 56px
  sticky header with neighbours on both sides: nothing beside it moves and the
  header does not change height.

  It opens downwards rather than centring on the active option. An open panel
  is 124px against a 56px header, so anchoring it on the second or third option
  would put its top edge 34px and 76px above the viewport.

  The active option leads. In fixed order the panel's first slot belongs to
  whichever theme is listed first, so the icon already under the pointer
  changes identity as the panel unrolls — hover the moon and the computer
  arrives under your cursor, and a click without looking sets the wrong theme.
  Leading with the active option keeps the invariant that the theme in force is
  the one in the anchor slot, before opening and after choosing. The reorder is
  done in the markup rather than with CSS `order`, so tab order and visual
  order stay the same thing, and stable keys mean a focused button keeps focus
  across the move.

  `direction` defaults to `"row"` and is ignored when the group is not
  collapsed, so nothing that already uses `ThemeSwitcher` changes. Devices that
  cannot hover still get the group always open, and there it takes its space in
  the layout rather than hanging over what is underneath.

- **`ScrollContainer` takes `active` and `onActiveChange`.** `active` brings an
  item to the front by its index, by the shorter way round when `infinite`;
  `onActiveChange` reports the item that arrived there, however it got there.
  Together they let something outside the component stand in for the markers —
  a row of names, a set of thumbnails, a table of contents — which previously
  was not possible at all: the index was internal state, and the forwarded ref
  was never attached to anything, so there was no handle on the run from
  outside.

  `active` is a command rather than a lock, and the effect that reads it is
  keyed on the prop alone. Were it to depend on where the run actually is,
  every drag would be undone a frame after it ended by an effect insisting on
  the last value the caller passed, and the run would fight the pointer. An
  `active` that never changes therefore does not pin the run in place;
  `onActiveChange` is how a caller stays level with it.

- **`ScrollContainer` takes `proximity`.** Tiles scale by their distance from
  the one in front, so the run has a focus that moves with it. It is continuous
  rather than stepped — the scale is computed from the live drag offset divided
  by the tile pitch, so halfway through a drag the outgoing and incoming tiles
  are the same size and the emphasis crosses between them as the pointer moves,
  instead of snapping when the track settles. `true` is a gentle default; a
  number is how much smaller each whole step away is, as a fraction. Tiles stop
  shrinking at 72% so a long run does not trail off into nothing. Off — the
  default — a tile carries no transform at all, not `scale(1)`, so it never
  becomes a containing block for anything the caller positioned inside it.

- **`Form`, a layout for a set of fields.** `density` carries the gap and the
  grouping as one decision, because they are one decision: `"stacked"` fuses
  the fields into a single control, with the borders of neighbours collapsed
  onto one hairline and only the outside of the group left round, while
  `"tight"` and `"spacious"` are ordinary gaps that leave every field its own
  border and radius. `columns` lays the fields out in a grid and takes a
  per-breakpoint map; a field can occupy more than one column with `span`;
  `size` sets the size of every field in the group, and a field that sets its
  own still wins.

  The corners are the point. Passing `corners="top" | "none" | "bottom"` down
  a stack is positional bookkeeping that breaks the moment a field is
  conditionally rendered or reordered — hide the third of four and the group
  ends on a square edge. `Form` derives them from the children that actually
  rendered and from where each one lands in the grid, so a ragged last row, a
  spanning field and a column count that changes with the viewport all come
  out right. A focused field is lifted above its neighbours, and nothing in
  the component clips, so the focus ring stays whole.

  `Input` and `Textarea` gained a `span` prop, read by `Form` and stripped
  before it reaches the DOM, and mark their bordered box with
  `data-surface="field"` so `Form` can reach the element that actually carries
  the radius. Children that do not mark a surface are laid out and spaced but
  keep their own corners.

- **Docs pages say whether you can install what they describe.** A `status`
  frontmatter field — `"alpha"` or `"unreleased"`, absent meaning available on
  `latest` — puts a tag in the sidebar and a notice under the page title.
  `VersionBanner` already said the site documents 2.0, but it says one thing to
  every page, and it cannot tell "shipped in the alpha" from "not published
  anywhere yet": it told both to install `@alpha`, which is wrong for the
  second. It is also above the sidebar, far from where someone arriving from a
  search result starts reading.

  Deliberately a separate axis from `navTag`. That one says *when something
  changed* and decays on a timer — grey at 30 days, gone at 60 — while
  availability stops being true only when a release makes it false, and a page
  can be both new and unreleased at once. Where both apply the sidebar shows
  availability, because in a column that narrow it is the more useful of the
  two.

  Applied to the six pages documenting components that do not exist in 1.8.5:
  `Book`, `Effect`, `InfoTip`, `NavItem`/`NavGroup`, `Scrubber` and `Setting`,
  verified against the published dist-tags rather than assumed. The media
  players page is left alone on purpose — its video half shipped in 1.8.5 and
  only the audio player is new, so the page as a whole is not alpha-only.

- **`Feedback` takes an `icon`.** It was locked to the variant's glyph, with
  `showIcon` only able to turn it off. `icon` accepts any `IconName`, so a
  custom name registered through `IconLibraryOverrides` works here too; leaving
  it out keeps the variant's icon.

- **`Placement`, `Side` and `Alignment` are exported from the package.** The
  `placement` prop of `Select`, `UserMenu`, `ContextMenu`, `CursorCard`,
  `DropdownWrapper` and `Animation` is now typed by our own union rather than
  the positioning library's. Previously all six emitted
  `import { Placement } from "@floating-ui/react-dom"` into their published
  declarations, so consumers resolved a dependency of ours to type a prop of
  ours, and changing positioning library would have been a breaking release
  over twelve string literals. The type is structurally identical, so existing
  code keeps compiling; `@floating-ui/react-dom` is unchanged and still does
  the positioning.

### Changed

- **`Particle` is now `ParticleFx`.** It was the one ambient effect without the
  `Fx` suffix, although `Effect` switches between it and `BlobFx`, `MatrixFx`,
  `WeatherFx` and `CelebrationFx`, and its docs page sat under Components. The
  page is now `/effects/particleFx`, and `/components/particle` redirects there.
  `Particle` is still exported as a `@deprecated` alias of the same component,
  so nothing breaks; it is removed in 3.0. The AI harness lists only
  `ParticleFx`, so generated code uses the new name. `Effect`'s
  `type="particle"` and `particle` props are unchanged: they are effect keys,
  like `blob` and `matrix`.

- **`SettingGroup` is one surface.** The header sat on whatever was behind it
  while the body it reveals painted `surface` on top, so opening a group read
  as a second panel stacked inside the first, and the border around it was the
  default opaque one. The background moves to the group itself, the body stops
  painting its own, and the outer border is `neutral-alpha-weak` — which is
  what a group nested in a panel needs, since it sits on whatever the panel is
  rather than on one assumed backdrop. The hairline between the header and the
  body stays: it is what separates the setting from the settings it gates.

- **A dropdown opens on the option it is already showing.** Every
  `DropdownWrapper`-based list — `Select`, `DatePicker`'s month and year
  selectors, an org switcher — opened focused on its *first* option regardless
  of the current value. On a long list that hides the answer: the year picker
  opened on 2001 with the chosen 2025 scrolled out of sight, and the arrow keys
  then walked from the top rather than from the selection. The panel now opens
  on the option marked `aria-selected="true"`, scrolled into view within the
  panel and never by scrolling the page, and falls back to the first enabled
  option for a list with no selection — a menu or a command palette behaves
  exactly as before. A selected option that is disabled is skipped, and a panel
  that leads with something other than its list, such as a searchable
  `Select`'s query field, still opens on that.

  `Option` already sets `aria-selected` from its `selected` prop, so lists
  built from `Option` need no change.

- **`useArrowNavigation` no longer writes `aria-selected`.** It set the
  attribute from `focusedIndex` on every keystroke, so a screen reader
  announced whichever option the arrow keys had reached as the selected one and
  the option the user had actually chosen as unselected. Highlighting is
  `data-highlighted` and the `highlighted` class, which are unchanged;
  `aria-selected` is the consumer's to author, and is now also what a panel
  reads to decide where to open. Anything that was relying on the hook to
  write it — the pattern the hook's own docs showed — should set it from its
  own selected value instead.

### Fixed

- **A `ScrollContainer` drag follows the pointer.** The effect that restores
  the track's transition one frame after the wrap-around jump ran for any
  `animated === false`, and a drag is the other thing that sets it false. One
  frame into a drag the transition came back on, so every offset update after
  that was eased over `--transition-duration-macro-long` instead of applied:
  the track crawled toward the pointer rather than following it. A 164px drag
  moved the track 46px, in increments of 40, 1, 2, 3. It read as sluggish
  rather than broken because the release is computed from the raw pointer
  delta, not from where the track had got to — the landing was right and the
  journey was not. Tracking is now exact 1:1.

- **A `MegaMenu` panel is measured at the width it is displayed at.** The
  dropdown was measured in one pass: every `fillWidth` child forced to
  `max-content`, the panel set to `width: max-content`, then both the width and
  the height read from that single unconstrained layout. The height that came
  back described a layout the panel is never shown in, and since the box is
  locked to it and clips, whatever the content grew by came off the bottom —
  measured at 14px on a two-column panel, enough to slice the last row. The
  width is now measured first, applied with the children restored, and the
  height read after the reflow. The open animation's `scale(0.9)` is switched
  off for the measurement too, so the numbers describe the panel's layout
  rather than whichever frame of the transition the measuring pass landed on.

- **A labelled `Textarea` no longer grows a scrollbar when you focus it.** The
  floating-label rule set `padding-top` on the value for every field but
  `padding-bottom` only on non-textareas, so a textarea's padding stopped
  adding up to its box. Focusing one floated the label, moved the top padding
  from the centring inset to the label offset, and left the bottom where it
  was: at size m the content needed 51.7px of a 46px box. The box cannot
  absorb it — the textarea is stretched to `--fld-h` by its parent — so the
  extra came off the bottom and the field scrolled its own single line, with a
  scrollbar down the side. Measured at every size: xs through l overflowed by
  up to 5.7px, and xl by 1px, which is still enough for a scrollbar.

  The exclusion is gone, so a floating label sets both paddings on a textarea
  exactly as it does on an input. Nothing without a label changes, because the
  rule only applies once a label is actually floating: a single-line textarea
  still centres its one line at every size, and a multi-line one still has
  equal space above and below. A labelled textarea's bottom padding is now the
  same `--fld-value-bottom` an input uses, which is tight at the smallest
  sizes — 0 at xs — because that is what the token scale leaves once the label
  has taken its share of a one-line box.

- **`Textarea` keeps its label when it also has a placeholder.** It rendered the
  label only when there was no placeholder — `{!placeholder && …}` — so
  `<Textarea label="…" placeholder="…" />` dropped the label from the markup
  entirely. Not mispositioned: absent. And since nothing fell back to
  `aria-label`, the field had no accessible name at all, which a screen reader
  reports as an unlabelled text box.

  `Input` never did this. It renders the label whenever one is given and floats
  it when `isFocused || isFilled || placeholder`, so the two sit together: the
  label above, the placeholder below it. `Textarea` now does the same, and the
  stylesheet needed nothing — `.base:has(.label.floating) .input` already
  clears the room, so the value drops to the floating-label offset on its own.

  Also removed a `[styles.placeholder]: placeholder` class that had no rule
  behind it in `Input.module.scss`, which resolved to `undefined` and put a
  literal `undefined` class on every textarea with a placeholder.

- **`Textarea` measures like the input beside it.** It pinned its own height
  inline — 48px with a placeholder, 56px without — which ignored `size`
  entirely and left a placeholder-only textarea 8px shorter than an `m`
  `Input`. Its first line then sat at the top of the content box while an
  input centres its value, an 11px step that reads as a misplaced placeholder.
  The height now comes from the size token like every other field, and the
  block is padded symmetrically so its first line lands where an input's
  single line does and the rest grows downwards from there. A field with a
  floating label is unaffected; that case still places the value under the
  label.

- **The docs sidebar shows which tag a page carries, not just a dot.** Every
  tagged page writes `navTag: "New"` or `"Update"` in its frontmatter, and the
  sidebar rendered only a coloured `Pulse` — so the two were distinguishable
  only as cyan against green, with the authored word thrown away and the whole
  meaning resting on hue. The dot stays; the word is now beside it.

- **`getPages` read frontmatter keys no page writes.** It took `navTag` and
  `navLabel` from `attributes.tag` and `attributes.tagLabel`, so both were
  always `undefined` on that path while `getNavigation` read the same
  frontmatter correctly.

- **`Feedback` centres its icon when there is nothing to align it with.** The
  root element hardcoded top alignment, which is right beside a heading and
  wrong beside a single line of text — the icon and the message shared only
  their top padding and sat top-flush. It now top-aligns when there is a
  `title` or `children` and centres otherwise. An explicit `vertical` prop
  still overrides the default, as before.

- **`ThemeSwitcher collapsed` was wider than the one button it showed.** The
  two hidden options collapse to zero width, but each still owned its share of
  the group's `gap`, so the pill carried a few pixels of empty space after the
  active theme. A hidden option now takes one gap with it, and the margin
  animates back with the width when the group opens.

- **A `DropdownWrapper` panel no longer slides or flashes as it opens.** The
  open animation scales the panel from 0.9 to 1 about a `transform-origin` that
  the stylesheet hardcoded to `top right`, so on every other placement the edge
  anchored to the trigger travelled by a tenth of the panel's size — measured
  in Chromium, a 480px panel on `bottom-start` drifted 48px sideways while
  opening. The origin is now derived from the placement Floating UI actually
  resolved, which matters because `flip()` is in the middleware: a panel that
  flips above its trigger has to grow from its bottom edge. Separately, Floating
  UI reports `0, 0` until it has measured, so the panel painted one frame at the
  corner of its positioning context before jumping to the trigger. It is now
  `visibility: hidden` for that frame — in the DOM and measurable, just not
  drawn.

- **`DatePicker`'s month and year selectors stay open, and stop throwing focus
  onto the calendar.** Three faults behind the same report, that the picker
  "doesn't feel native":

  - Both selectors could be open at once, stacked over the calendar. Each
    trigger calls `stopPropagation`, so opening one never reached the other's
    outside-click handler. They are now mutually exclusive, the way a native
    select is.
  - Opening either one closed it again about 20ms later. `DropdownWrapper`
    tested "did focus leave the panel?" against the panel element, but the
    panel is wrapped by `FocusTrap` and `ArrowNavigation`, each of which
    renders a focusable container *above* it and focuses that container itself
    as the panel opens. Focus arriving on one of those read as focus leaving.
    Containment is now tested from the portal's outermost element. Autofocus
    also now waits for Floating UI to measure, since a `visibility: hidden`
    element cannot take focus and the attempt was landing nowhere.
  - Closing a selector jumped focus onto a day button instead of leaving it on
    the trigger. `useArrowNavigation` focused `initialFocusedIndex` on every
    mount, and the picker remounts its calendar whenever a selector closes. A
    mount pass now takes focus only when the consumer passed `autoFocus`, or
    when nothing else holds it — after a keyed remount the element that had
    focus is gone, so focusing restores rather than steals.

  `ArrowNavigation`'s own container autofocus was racing the hook's item
  autofocus on a 0ms timer, so a list settled on its first option or on the
  container depending on how much layout work landed in between; it now defers
  to the item. `apps/dev/src/app/(main)/datepicker-check` is the browser
  fixture these were measured against.
- **`FocusTrap` no longer pulls focus back to the first focusable element.**
  Its `autoFocus` ran whether or not focus was already inside the trap, so it
  competed with whoever had placed focus more precisely: measured in Chromium,
  reopening a `DatePicker`'s year list landed on 2024 and was then dragged back
  to 2001 two milliseconds later, and which one won depended on whether
  Floating UI had to measure the panel again. It now defers when focus is
  already inside, which is what a trap is for — keeping focus in, not deciding
  where it sits.

- **A `DropdownWrapper` forgets its focused index when it closes.** The index
  seeds `ArrowNavigation`'s `initialFocusedIndex`, which is read once at mount,
  so the next open started from the last session's index and never resolved the
  current selection at all.

- **Scrolling an option into view no longer moves the page, or lands short.**
  It called `scrollIntoView`, which walks every scrollable ancestor. It now
  scrolls only the nearest scroller inside the panel, measured in layout pixels
  rather than through `getBoundingClientRect` — the panel scales from 0.9 to 1
  as it opens, so rects taken during that animation are up to a tenth short and
  left the selected row 35px below the scrollport, just off the bottom edge.

## [2.0.0-alpha.1] — 2026-09-17

The second alpha preview, on the same **`alpha`** dist-tag. `npm install
@once-ui-system/core` still resolves the 1.8 line; asking for this one stays
deliberate:

```bash
npm i @once-ui-system/core@alpha
```

Mostly regressions the first alpha shipped and the first alpha found — which
is what an alpha is for.

### Fixed

- **`CountFx` no longer freezes when `value` reverts mid-animation.** A run
  started from the last *completed* value, which was recorded only when an
  animation reached its end. Changing `value` back while one was still in
  flight therefore hit the `value === previousValueRef.current` early return
  after the effect cleanup had already cancelled the frame: nothing was left
  driving the number, and the display stayed on whatever intermediate value it
  happened to be showing until some third value came along. A monthly/annual
  pricing toggle clicked twice in quick succession was enough to trigger it.
  Runs now start from whatever is on screen rather than from a completion
  guarded ref, so an interrupted transition reverses from where it got to and
  always settles exactly on the target. The `smooth` effect renders its digit
  wheels from the same origin, which now tracks the run in flight instead of
  the last one that finished. Reported and diagnosed by @chanderlud in
  [#134](https://github.com/once-ui-system/core/issues/134).
- **`DatePicker` and `Carousel` rendered invisible, but interactive, for four
  minutes.** The 2.0 pass that moved `RevealFx.delay` to milliseconds also
  multiplied the two `speed` values in core by a thousand — and `speed` was
  already milliseconds, so the calendar's reveal became a 250-second opacity
  transition and the carousel slide's a 300-second one. The buttons were
  mounted, focusable and clickable underneath; you just could not see them.
  Both are back to 250 and 300, and a test fails on any core component that
  asks `RevealFx` for a reveal slower than five seconds.
- **`Table`'s page-size select was a 2rem sliver, `User`, `UserMenu`, `OgCard`
  and `Avatar` skeletons filled their container.** 2.0 renamed `height` to
  `size` on the field components and replaced `Skeleton`'s own `width` /
  `height` scale with `size`, and the codemod applied that to consumer trees —
  but core's own call sites were never run through it. `height="xs"` on the
  pagination `Select` and the table search, `height="m"` on the `User`
  skeleton and four on `OgCard`'s all landed on the Flex layout prop of the
  same name, where `xs` and `m` are spacing tokens; `Avatar`'s loading circle
  passed `width` / `height` tokens instead of `size`. All are on the 2.0 names,
  the page-size select gets 5rem to show its value, and a test scans every
  component for the 1.8 spellings.
- **`OgCard` showed a loading skeleton over data it was handed.** With both
  `url` and `ogData` set, the fetch for the URL still ran and `loading` stayed
  true until it finished, so the mock-data card drew skeletons over content it
  could already render. Provided data is never fetched for now, and never
  loading.
- **The time picker's header showed `13:14 PM`.** It printed the 24-hour value
  and then appended the meridiem; it prints `01:14 PM` now.
- **The published package now carries its license text.** `package.json` has
  declared `"license": "MIT"` all along, which is what license scanners read,
  but the grant itself never shipped: the MIT file lived only at the monorepo
  root, and npm includes a license only when it finds one in the package
  directory. No tarball up to and including 2.0.0-alpha.0 carried one. The
  notice also now names Dopler, the entity, rather than Once UI, the product.

### Fixed (docs site, not published code)

- **Markdown tables rendered as raw pipes.** The docs pipeline had no GFM, so
  the harness table on the AI coding page and the clamp table on the Input page
  printed their source. `remark-gfm` is in the pipeline now and a markdown
  table renders through the design system's `Table`, like every other table in
  the docs. Two harness links pointed at the wrong files on the way.
- **The `IconButton` custom-content example lost its label on the primary
  button.** The `Text` inside forced `onSolid="neutral-medium"`, a neutral
  on-solid token over a brand solid, which is near-white on the docs' contrast
  solids. A button already sets the text colour for its own surface, so the
  example inherits it.
- **The "Copy for LLM" menu's three options carry prefix icons** (document,
  OpenAI, Claude). The two brand marks come from `react-icons`, registered in
  the docs app's own icon library as the harness rules prescribe.
- **The `Option` prefix example rendered nothing:** it passed `icon` to `Icon`,
  whose prop is `name`.

### Changed

- **Agent guidance: a prop another prop already implies is a default too.** The
  harness told agents to omit `position="relative"` and then shipped examples
  writing `fillWidth` beside `maxWidth` (which already fills the width),
  `minWidth={0}` beside `fillWidth` (which already sets `min-width: 0`), and
  `border="neutral-alpha-weak"` where bare `border` draws the default border —
  the surface recipe itself was written that way, in the rules, the compact
  rules, a task bundle, `AGENTS.md` and 15 example files. All of them now use
  the short forms, and the rules gain the principle behind them plus one on
  `zIndex`: it belongs to an isolated stacking group (a decorative layer and
  its content sibling, a sticky header over its pane), not to a lone element
  or a page-wide ladder.

  `validate-ai-code` enforces the three mechanically, per element rather than
  per file, with `--fix` for each; it also flags a `zIndex` in a file with
  nothing positioned absolute, fixed or sticky. Tag scanning is brace-aware
  now, so a `>` inside an arrow function in a prop no longer ends the tag
  early. Covered by tests.

## [2.0.0-alpha.0] — 2026-09-16

Published to the **`alpha`** dist-tag, not `latest`. `npm install
@once-ui-system/core` keeps resolving 1.8.4, and every `^1.8.x` range in the
wild is unaffected — a prerelease does not satisfy a stable range, not even
`^2.0.0` or `*`. Getting it is deliberate:

```bash
npm i @once-ui-system/core@alpha
```

This is a preview of 2.0, not 2.0. The API below is what we intend to ship,
but the point of an alpha is to find out where that is wrong, so treat it as
open to change and please report what breaks. Three things are known and
deliberate:

- **The published package is bundler-only.** `dist` is ESM syntax in `.js`
  files without `"type": "module"`, so Next.js, Vite and friends load it and
  plain Node `require`/`import` does not. That predates this release; fixing
  the module format is a 2.0 decision that has not been made yet.
- **`@once-ui-system/foundations` is not published.** Core inlines its SCSS and
  CSS at build time, so consumers install nothing new.
- **Breakpoints are fixed.** See `MIGRATING.md` §7.

Heading to **2.0**, not to 1.9. `package.json` carries `2.0.0-alpha.0` so
nothing here can be published as a version nobody chose — 1.9.0 was a working
number bumped ahead of any release decision, and it is now skipped entirely.

The `ThemeInit` fix that briefly lived under a 1.9.0 heading shipped instead as
**1.8.4** (published 2026-08-28), cut from the tree that produced the published
1.8.3 so it reached `^1.8.x` consumers with nothing to migrate. Its entry is
below, in its own release.

Classification is **major** by [RELEASING.md](RELEASING.md)'s own criteria, and
no longer open: props are renamed, three modules leave the root barrel for
subpaths, a type union narrows from `string`, and a browser floor appears where
there was none. What remains is the maintainer's publish decision — whether 2.0
ships as scoped here, or whether any of it waits.

**What a 1.8.x app has to do.** Five things, in the order it makes sense to do
them — [MIGRATING.md](MIGRATING.md) walks each one:

1. Run the codemod. It applies every prop rename below, component-scoped, and is
   a no-op on its own output.
2. Move chart, `CodeBlock` and `MediaUpload` imports to the `/data`, `/code` and
   `/media` subpaths, and install the peer each one names. The codemod does this
   too.
3. Rewrite `ColorInput`'s `onChange` body by hand — the signature changed, and a
   rename cannot express that.
4. Import `LayoutProvider` from `@once-ui-system/core/next`, if the app is a Next
   app, to keep 1.8.x link and image behavior.
5. Check the browser floor: scheme tokens are `oklch()` now, which needs Chrome
   111 / Safari 15.4 / Firefox 113.

Nothing else is required to build. `IconName` is a real union rather than
`string`, so a name that used to render a blank space is now a type error — that
surfaces bugs an app already had, it does not create work.

**The Next.js step in detail.** `ElementType` (which backs `SmartLink` and any
`Button` / `Card` / `ToggleButton` with `href`), `Media`, `Logo`, `MegaMenu` and
`Kbar` now render through the adapter layer, whose defaults are plain DOM —
`<a>`, `<img>`, `window.location.assign`. Keeping 1.8.x behavior is a one-line
change — the import path for `LayoutProvider`:

```diff
- import { LayoutProvider } from "@once-ui-system/core";
+ import { LayoutProvider } from "@once-ui-system/core/next";
```

That provider is core's `LayoutProvider` with the Next adapters already
installed. No provider is added to the tree and no props change. Apps that
compose `AdapterProvider` themselves can keep using `NextAdapterProvider`
directly.

Without either, internal links full-page reload and images skip `next/image`
optimization. The DOM fallbacks are what make core usable outside Next, and are
covered by `adapter-fallbacks.test.tsx`.

Automatic detection was investigated and rejected on evidence rather than
taste. The bundler half works — a guarded `await import("next/link")` builds
clean under esbuild and Vite with no Next installed, and degrades to the DOM
fallback. React is the blocker: the DOM `useNavigate` returns a closure while
the Next one calls `useRouter` and `useCallback`, so swapping implementations
after mount breaks the rules of hooks. Resolution must therefore settle before
the first render, and a browser bundle has no synchronous way to conditionally
resolve an optional module.

### Breaking

**Prop API standardisation.** Every place where one prop name carried two
meanings, or one meaning went by two names, is resolved. All of it is
mechanical: the codemod applies the renames component-scoped, following import
aliases, and running it twice is a no-op.

```bash
curl -O https://raw.githubusercontent.com/once-ui-system/core/main/scripts/codemod-2.0.mjs
node codemod-2.0.mjs src --dry   # report only
node codemod-2.0.mjs src
```

Boolean props that toggle visibility now read `showX`, leaving the plain name
for the thing itself:

| Component | 1.8.x | 2.0 |
| --- | --- | --- |
| `ProgressBar` | `label?: boolean` | `showLabel` |
| `Feedback`, `Toast` | `icon?: boolean` | `showIcon` |
| `DataTooltip` | `colors?: boolean` | `showSwatches` |

State props drop the `is`/`has` prefix, restoring the convention the docs
already prescribed (`basics/components` — "use `open` instead of `isOpen`"):

| Component | 1.8.x | 2.0 |
| --- | --- | --- |
| `Dialog`, `Modal`, `DatePicker`, `DropdownWrapper`, `EmojiPickerDropdown`, `KbarContent` | `isOpen` | `open` |
| `Checkbox`, `RadioButton`, `Switch` | `isChecked` | `checked` |
| `Checkbox` | `isIndeterminate` | `indeterminate` |
| `DatePicker`, `DropdownWrapper` | `isNested` | `nested` |
| `NavIcon` | `isActive` | `active` |
| `Input`, `Textarea`, `Option` | `hasPrefix` / `hasSuffix` | `prefix` / `suffix` |

Four of those names were held by React's own DOM attribute types — `checked`
and `size` on `InputHTMLAttributes`, `prefix` on the base `HTMLAttributes` (the
RDFa attribute) — which is why the prefixes existed at all. Those components
now `Omit` the inherited declaration and declare their own. The cost is that
the native attribute can no longer be forwarded: `<Input size>` is the token
scale, not the HTML character-width attribute.

`radius` now means one thing everywhere — the roundness scale that
`StyleProps` has always defined. Corner selection, which had been overloading
the same name on five components, moves to `corners`:

```diff
- <Button radius="top-left" />
+ <Button corners="top-left" />
  <Button radius="none" />   // unchanged — "none" is roundness, not a corner
```

Affects `Button`, `IconButton`, `Input`, `Textarea`, `ToggleButton`. This is
the one rename the codemod decides by value rather than by name; a computed
`radius={expr}` is reported rather than rewritten.

`variant` now means appearance everywhere. `Pulse` and `Tag` were using it
for a **colour scheme**, which is why the prop had seven incompatible value
spaces across thirteen components; both now take `scheme`.

**Timing props are milliseconds, consistently.** An audit found the library was
split three ways: most timings were already ms (`Animation.duration` and
`.delay`, `TypeFx.speed`/`.delay`, `Hover.delay`/`.hideDelay`,
`GlitchFx.interval`, `Carousel.play.interval`, `CountFx.speed`,
`RevealFx.speed`), two were seconds, and four `speed` props on
`CelebrationFx`, `WeatherFx`, `MatrixFx` and `Particle` are unitless
multipliers that are not durations at all and are unchanged. The two outliers
move to ms:

```diff
- <RevealFx delay={0.2} />        <ShineFx speed={0.75} />
+ <RevealFx delay={200} />        <ShineFx speed={750} />
```

`RevealFx` was the sharpest case: its `delay` was seconds while its own
`speed`, on the next line of the same interface, was already milliseconds.

**`Skeleton` drops its second size scale.** It extends `Flex`, so width is now
expressed the way it is on any other element — `width="80%"`, `maxWidth={24}` —
instead of a five-step scale that only ever meant percentages. What remains is
`size`: the height of a `line`, the diameter of a `circle`. `delay` becomes
milliseconds rather than a `"1".."6"` index into six fixed classes.

```diff
- <Skeleton shape="line" height="s" width="l" delay="3" />
+ <Skeleton shape="line" size="s" width="75%" delay={300} />
```

**`fill` means layout everywhere.** `Media`, `Carousel` and `Swiper` each
declared a `fill` of their own, shadowing the `StyleProps` layout prop of the
same name that every Flex-derived component has (`fillWidth` + `fillHeight`).
So `<Media fill />` did not fill anything — it dropped the intrinsic aspect
ratio and handed sizing to the parent, which is a reasonable thing to want and
not remotely what the name says. That behaviour is now `stretch`, and `fill` on
those three means what it means on everything else.

```diff
- <Media fill />        <Carousel fill />        <Swiper fill />
+ <Media stretch />     <Carousel stretch />     <Swiper stretch />
```

**Colour props that paint into SVG accept tokens again.** `color` on
`LinearGauge`, `RadialGauge`, `Particle` and the chart module, and
`colorStart` / `colorEnd` / `color` on `Background`'s gradient, dots, grid and
lines, were typed as bare `string` — so a design token was accepted but never
suggested, and a typo in one was never caught. They now take `ColorValue`,
which is `Colors | (string & {})`: tokens autocomplete, and a raw `#fff`,
`rgb(...)` or `var(...)` still passes, because these values are painted into
SVG rather than applied through a class.

Other divergences resolved:

- `Input` and `Textarea` take `size` instead of `height`. It was always a
  t-shirt scale rather than a dimension, and only spelled `height` because
  `size` was inherited from the DOM.
- `SegmentedControl` becomes an ordinary controlled input: `selected` → `value`,
  `onToggle` → `onChange`, `defaultSelected` → `defaultValue`. `selected` is a
  boolean on the five other components that have it, and `onToggle` is
  `() => void` on the other four.
- `RevealFx` takes `revealed` instead of `trigger`. It is controlled state;
  `trigger` elsewhere is either the element that opens something or a mode union.
- `ColorInput`'s `onChange` hands back the value, `(value: string) => void`,
  like every other `onChange` in the library, instead of a hand-built
  `ChangeEvent`. **The codemod flags this one but cannot rewrite the callback
  body** — the signature changed, so the handler needs a human.

Components deriving their props from `Input` (`Select`, `NumberInput`,
`TagInput`, `ColorInput`, `DateInput`, `DateRangeInput`, `PasswordInput`) and
from `DropdownWrapper` (`EmojiPickerDropdown`) inherit these renames; the
codemod knows their tags. Property accesses on `ComponentProps<typeof X>`
(`props.isChecked`) are not JSX and are surfaced by `tsc`, not rewritten.

**Charts, `CodeBlock` and `MediaUpload` move to their own subpaths.** The lazy
`await import()` and its `catch()` never made `recharts`, `prismjs` and
`compressorjs` optional. A bundler resolves the specifier when it walks the
module graph, so the failure came at resolution and the fallback never ran — and
the root barrel re-exported `code`, `media` and `data`, which put all three
specifiers into every consumer's graph. Reproduced on an app rendering no chart,
no `CodeBlock` and no `MediaUpload`: it still could not build without all three
installed. The plumbing was there; it had never worked.

```diff
- import { LineChart, CodeBlock, MediaUpload } from "@once-ui-system/core";
+ import { LineChart } from "@once-ui-system/core/data";
+ import { CodeBlock } from "@once-ui-system/core/code";
+ import { MediaUpload } from "@once-ui-system/core/media";
```

An app that never imports a subpath never has the specifier, so the three are
optional peers for real — 13.5M of install weight nobody pays for by default —
and the `MissingDependency` fallback finally means what it says. The codemod
moves the imports; 53 files across the fleet named these from the root. Core's
published types no longer import `CurveType` from recharts either, so skipping
the peer no longer breaks typechecking in an app that never touches a chart.

**Icon names are a union, and the registry is not typed against react-icons.**
Core rendered 54 icons through `react-icons`, so every consumer installed 85M for
about 4 kB gzipped of SVG — 68M of it icon families core never touched. It was
never a bundle problem; it was an install problem and a typing problem. The data
is inlined now (`src/icons/data.ts`, generated by `scripts/generate-icons.mjs`
from `icon-manifest.json`), `react-icons` is a devDependency used only to
regenerate it, and a parity test renders all 76 against their originals and
asserts identical markup. A fresh consumer install of core goes from **513M to
47M**.

The type change matters more than the megabytes. `Icon` renders its component
with no props at all, so all core ever needed was "something that returns an
SVG" — yet the registry was typed against react-icons' `IconType`, putting one
vendor in the public API of every app that registered an icon. It is structural
now: react-icons, lucide, heroicons or a hand-written SVG all satisfy it. And
because of that annotation `IconName` collapsed to `string`, so every name
compiled, typos included, and a wrong one meant a console warning and a blank
space. It is a real union now, extended by declaration merging:

```ts
declare module "@once-ui-system/core" {
  interface IconLibraryOverrides {
    rocket: true;
  }
}
```

Turning that on immediately found icons core was already rendering as nothing:
`opacity` and `inbox` in components, `chevronDoubleLeft` and `chevronDoubleRight`
in `Table`'s pagination, and `email`, `loading` plus seventeen more across
fifteen shipped AI example blocks — the blocks agents copy. Those names are
registered where they were sensible (**76 icons**, up from 54) and corrected
where they were not. Brand marks stay out: they are trademarks, they date, and
every app in the fleet already registers its own.

**`Textarea` grows with its content by default.** `lines` was `3`, so every
textarea that never named one was a fixed three-row box with a resize handle.
It is `"auto"` now: the field sizes itself to what is in it, and the handle
appears only on a fixed height, since a textarea that manages its own height has
nothing to hand over.

```diff
- <Textarea id="notes" label="Notes" />              // three fixed rows
+ <Textarea id="notes" label="Notes" />              // grows with content
+ <Textarea id="notes" label="Notes" lines={3} />    // the old behaviour
```

The wrapper keeps `min-height: var(--fld-h)`, so an empty one is still a full
field tall rather than collapsing to a single line. `resize` now only applies
alongside a numeric `lines`. The codemod strips `lines="auto"` where it was
written explicitly, since it says nothing 2.0 does not already do; a numeric or
computed `lines` is left alone.

**Scheme tokens are `oklch()`, which sets a browser floor.** All 285 scheme
values are expressed in OKLCH. Nothing renders differently where the function is
supported — every value round-trips to the hex it replaced, verified by building
the docs and painting each token to a canvas in a real browser, 228 of 228
pixel-identical against the hex at HEAD. What it buys is that the numbers mean
something: `oklch(0.6743 0.1670 261.54)` says "two thirds as light as white,
moderately saturated, blue" where `#5A93FC` says nothing. The cost is that an
older browser drops the declaration rather than approximating it, so the floor is
**Chrome 111, Safari 15.4, Firefox 113** (2022–23), with no fallback. The
`--static-*` values stay hex, because black, white and transparent are clearer
that way. The ramps themselves are untouched.

### Fixed

- **The mega menu's dropdown shadow is no longer clipped.** `MegaMenu` put
  `overflow: hidden` on the positioned box that holds the panel and `shadow="xl"`
  on the surface inside it, so the shadow — drawn outside the surface's border
  box — was cut off at the panel's own edge. The clip is not the mistake: it is
  what keeps the contents inside the box while its width and height animate
  between two groups of different size. An element's own box-shadow, unlike its
  descendants, is not clipped by its own overflow, so the two belong on the same
  element. The clipping box now takes the radius and the shadow and the surface
  gives them up; the 8px top padding moves into `top` in exchange, because the
  two boxes have to coincide exactly for their rounded corners to.

- **`background="transparent"` and `solid="transparent"` do something.** Both
  values were in the prop types with no class behind them: the class helper
  returned `transparent-border` whatever type it was given, so they applied
  nothing to the background and quietly cleared the author's border instead, and
  on the client path the background case returned no class at all. The helper
  now follows its `type` argument, and the two missing utilities
  (`transparent-background`, `transparent-solid`) are generated.

- **`ThemeSwitcher` now exposes which theme is active.** The active option was
  marked only by its `"primary"` variant, so assistive technology had no way to
  tell the three buttons apart. Each now carries `aria-pressed`.

- **A failed emoji fetch no longer fails the build — or the publish.**
  `prepack` runs `pnpm build`, and the build regenerates
  `src/data/emoji-data.json` from GitHub. Behind a proxy, a TLS-intercepting
  network, or offline, that fetch threw and `process.exit(1)` took
  `npm publish` down with it. The categorised file is committed, so a fetch
  failure now keeps it, warns, and lets the build continue; the script exits
  non-zero only when there is genuinely no file to fall back to.
- **Inputs no longer zoom iOS Safari on focus, and the floating label and value
  are placed by ink.** Three separate things were wrong with a field on a phone.
  iOS Safari zooms when a focused control computes below 16px, and
  `--font-scaling-mobile: 15px` put xs, s and m under it — m being the default.
  Raising the mobile root does not fix it (xs and s use `font-s`, still 14px at a
  16px root; clearing 16px that way needs a root of 18.3px, which is no longer a
  dense product UI), so the clamp goes on the focusable control alone, on touch
  only, with a line-height floor of 1.3 beside it — otherwise xs and s would put
  16px glyphs in a 16.88px line box. `l` and `xl` compute identically on touch and
  desktop, as they always did. Placement was the older bug and has nothing to do
  with zoom: every size shared one `padding-top: 1rem` and a hand-picked label
  offset while heights ran 2.5rem to 4.5rem, so at m the gap between the label's
  baseline and the value's cap height was 1.4px, and at xl it was negative — the
  value overlapped the label while 28px of dead space collected underneath. Both
  are derived per size now from where the ink falls (cap height, baseline,
  descender) centred in the box the value really gets; the worst top-to-bottom
  imbalance across the whole scale is under a pixel. xs and s gain a touch-only
  height floor of 40 and 48px — both were under the tap-target minimum, and a
  flat 48 would have cleared it but collapsed the two sizes into each other.
  `fontSizeMap` is gone from both components: the stylesheet owns font-size and
  line-height now, so the clamps can reach them.
- **`StylePanel` wrote two settings straight to `localStorage`.** `data-solid`
  and `data-solid-style` bypassed `ThemeProvider` entirely, so they ignored any
  persistence setting. They go through the provider now. Row dividers also move
  from a per-row border prop to one stylesheet rule, so hiding or reordering rows
  can no longer leave a border on the last one; and only the `DataStyle` row
  reaches for `DataThemeProvider`, where the whole panel used to require one in
  the tree.
- **An operable `Card` with no explicit `radius` got the class
  `radius-undefined`.** The fallback was written `` `radius-${flex.radius}` ||
  "radius-l" ``, and a template literal is a string — truthy even when the value
  inside it is `undefined` — so the `||` never ran and the focus ring had no
  radius to follow. A static `Card` also painted `cursor: interactive`, promising
  a click it had no handler for; the cursor is now tied to `href` / `onClick`
  like the focus ring and the role already were.
- **The AI harness's validator was telling agents to write 1.8.x timings.** Its
  `RevealFx.delay` rule read "delay is in seconds — use index * 0.1", which 2.0
  inverts; it now flags seconds and asks for milliseconds. Two of its rules also
  fired on correct code, which is the worse failure for a tool agents are meant
  to trust: `color.tokens` matched any string shaped like hex, so a table of
  order ids (`"#1024"` is a valid #RGBA literal) failed, as did the `fill` and
  `stroke` of an inline `<svg>` — the exact values 2.0 types as `ColorValue`
  because no token can express them. And `Card.interactive` fired on a `Card`
  handed to a `trigger` prop, which its owner operates. Six of the 26 shipped
  example blocks failed their own validator before this; three do now, and those
  three are judgement calls rather than defects. The rules are covered by tests.
- **The shipped AI examples still used `fill` on `Media` and `Carousel`**, which
  2.0 renames to `stretch` — a rename `tsc` cannot catch, because `fill` stayed
  valid as the layout prop it now means. Corrected in `auth.tsx` and
  `blocks/Streaming1.tsx`.
- **The icon registry was too small for the products built on it.** An audit of
  every `Icon`, `prefixIcon`, `suffixIcon` and `arrowIcon` call across magic,
  motion, studio, scenetic and magic-convert found **127 distinct unregistered
  names over 531 call sites** — every one rendering a blank space today, and
  every one becoming a type error under 2.0's `IconName` union. The registry goes
  **76 to 99**, adding the product-UI glyphs the fleet actually asks for: `home`,
  `folder`, `file`, `image`, `video`, `chat`, `time`, `lock`, `heart`, `tag`,
  `bolt`, `globe`, `star`, `starFill`, `bookmark`, `filter`, `upload`,
  `arrowLeft`, `forward`, `barChart`, `banknotes`, `store` and `organization`.
  That clears 207 of the 531. The parity test covers all 99. Brand marks stay
  out, as they were: they are trademarks, and an app registers its own.
- **The codemod renames six icon names that were only misspelled.** `email`,
  `more`, `conversation`, `sparkles`, `externalLink` and `shop` are not missing
  icons — they are `mail`, `moreHorizontal`, `chat`, `sparkle`, `arrowUpRight`
  and `store` under a name someone guessed, about 46 more call sites. The `name`
  rewrite is scoped to `<Icon>`, since `name` means something else on nearly
  every other component; `window`, `split`, `stop` and `description` are each
  plausibly several things and stay type errors for a human.
- **`ToggleButton` takes a `radius`.** Roundness followed `size`, and `corners`
  could only scope it — so a tall row with modest corners, which is what every
  sidebar in the fleet wants, had no prop at all. Aveiro and Studio both reached
  for `style={{ borderRadius: "var(--radius-m)" }}` instead, five call sites
  between them. It falls back to `size` when unset, so nothing changes for
  anyone not asking.
- **`Kbd` belongs in a sentence.** It renders a `Flex`, and `Flex` is
  `display: flex`, so every key in prose broke the line and stretched to the
  column width. The Scrubber page showed four of them stacked as full-width bars
  between the words describing them. `inline` and `fit` now, both overridable.
- **`Carousel` and `Swiper` blurred the edges of their own images.** Both put a
  `Fade` down each side with `base="transparent"` — a gradient from transparent
  to transparent, which paints nothing. The only thing those elements ever
  rendered was `Fade`'s `backdrop-filter: blur(0.5rem)`, so what reached the
  screen was a 6rem blurred strip over the artwork and no fade at all. Swiper's
  was not even gated: Carousel's at least waited for hover, Swiper's was on the
  whole time. Removed. The chevron already carries its own surface, which is the
  affordance those strips were reaching for; an edge treatment that is wanted can
  come back with a real `base` and a radius.
- **The carousel chevrons had their borders shaved.** Each sits in a wrapper that
  paints an opaque surface behind it, and the wrapper was `radius="l"` with
  `overflow="hidden"` while `IconButton` at size `m` is `radius-m`. The larger
  corner cut into the smaller one, clipping the button's border at all four
  corners. The wrapper matches the button's radius now, and with the radii equal
  there is nothing left to clip.
- **The chart, `CodeBlock` and `MediaUpload` APIs were missing from the spec
  entirely.** Each of these ships as a lazy shell (`X.tsx`) in front of the real
  implementation (`X.impl.tsx`), which is what lets their dependency stay an
  optional peer. The spec generator read the shell only, saw props declared in
  another file, and recorded a wrapper relationship — so all six came out with
  `props: {}` and a phantom `extends: ["X.impl", "interfaces"]` naming types the
  spec never defined. `series` and `data` appeared nowhere in it. The generator
  now treats an `X.impl` sibling as the same component (reading its defaults
  too, since the shell only forwards props) and a module-local `interfaces.ts`
  as a mixin like the global one. `LineChart` goes from 0 to 17 props, `BarChart`
  and `LineBarChart` to 12, `PieChart` to 10, `CodeBlock` to 19, `MediaUpload` to
  17, and `ChartProps` joins the shared mixins rather than being copied four
  times. No other component's props changed. This is what left agents
  extrapolating a chart API from examples — and `BarChart` had no example to
  extrapolate from.
- **A props table printed a mixed union as one unreadable blob.** The docs' table
  split a union into separate values only when *every* member was a quoted
  literal, so `"none" | "percentage" | string[]` on the gauges, or
  `Colors | "surface" | boolean`, fell through and printed raw. Any union splits
  now, on its top-level `|` only — the old naive split would have cut through
  `Record<string, A | B>`.
- **A collapsed `CodeBlock` faded to the wrong colour, and put its button in the
  wrong place.** The fade over a collapsed block was `base="page"` while the
  block paints `surface`, so wherever the two tokens differ — dark mode, where
  page is `lab(2.7%)` and surface `lab(6.8%)` — it laid a band of page colour
  across the bottom of the code. It takes the block's own `background` now, and
  an explicit `style.backgroundColor` carries through to it. `View code` also sat
  dead-centre of the collapsed area, over the code it was covering; it is
  anchored 12px above the bottom edge instead.
- **`Media` honours `fillWidth={false}`.** It accepted the prop, destructured
  it, and then hardcoded `fillWidth` on the element anyway, so the value was
  silently discarded. Found while renaming `fill` above.
- **`SplitView` works on touch, and collapses to tabs on small screens.** The
  divider listened for `mousedown` and `mousemove` only, so on a touch device it
  could not be dragged at all — no amount of changing direction helped, because
  no drag ever started. It uses pointer events now, which cover mouse, pen and
  touch in one path, with pointer capture so the drag survives the finger
  leaving the handle.

  Below `collapseBelow` (default `s`) the split becomes tabs showing one panel
  at a time, since a resizable split is a poor pattern on a phone in either
  orientation: neither pane is usable at any ratio, and a drag handle competes
  with page scrolling. Pass `labels` to name the tabs.

  Two further faults fixed on the way: `defaultSplit`, `minSplit` and `maxSplit`
  were accepted and then ignored — the hook hardcoded 0.3, 0.2 and 0.8 — and the
  divider was pointer-only despite the docs claiming it was keyboard
  accessible. It is now a focusable `role="separator"` that arrow keys move in
  5% steps and that reports its position through `aria-valuenow`.

- **The date-and-time picker no longer corrupts the time as you edit it.** Two
  faults compounded into what looked like the field flipping between AM and PM
  while typing. `handleTimeChange` takes a 1–12 hour, but the minutes field and
  the AM/PM control both passed `selectedTime.hours`, which is 24-hour — so at
  9:31 PM, editing the minutes re-applied the PM offset (21 + 12 = 33),
  `setHours(33)` rolled the date forward a day, and the hour came back as 09.
  Every further edit compounded it. Verified in a browser: before, editing the
  minutes at `Aug 15, 21:31` produced `Aug 16, 09:45`; after, `Aug 15, 21:45`.
- **The time panel no longer disappears mid-edit.** `DateInput` keyed the picker
  on `value.getTime()`, so every hour, minute or AM/PM change altered the key
  and React unmounted and remounted the whole picker — resetting it to the
  calendar view while the dropdown stayed open, which reads as the picker
  closing itself. The key now depends only on open state; the picker already
  syncs to a changed `value` in an effect.
- **A dropdown no longer closes when a click lands on something unfocusable
  inside it.** `focusout` treated a null `relatedTarget` — the padding of a
  field, the gap between two stepper buttons, a label — as focus leaving the
  panel. A genuine outside click is already handled separately.

- **Icon-only controls announce what they do, not which glyph they use.**
  `IconButton` falls back to the icon *name* as its accessible label when given
  no `tooltip` and no `aria-label` — so a carousel control announced
  "chevronRight button" and table pagination announced "chevronDoubleLeft
  button". The fallback stays, because an unnamed button is worse than a badly
  named one, but core's own components no longer rely on it: 21 call sites
  across `Table`, `Carousel`, `DatePicker`, `ScrollContainer`, `CompareImage`,
  `PasswordInput`, `InteractiveDetails`, `StyleOverlay`, `CodeBlock` and
  `ChartHeader` now carry real labels, and a test fails the build if a new one
  appears.

  `StylePanel`'s four swatch pickers were worse than mislabelled: the click
  handler and `tabIndex` sit on a wrapping `Flex`, so the focusable element was
  a div with no role and no name at all, while the `IconButton` inside was
  decorative. The label, `role="button"` and `aria-pressed` now sit on the
  element that is actually the control.

- **`opacity={0}` and `zIndex={0}` now work.** Both are legal values — `Opacity`
  includes `0`, `zIndex` includes `-1` and `0` — and `.opacity-0` / `.z-index-0`
  ship in the stylesheet, but the class list guarded them on truthiness rather
  than presence, so the single most useful value of each prop (hide a layer, pin
  to the base stacking level) silently did nothing. The responsive `opacity`
  variants already had the correct check; the base value and all four `zIndex`
  breakpoints did not. Found while building a hover cross-fade, where both
  images rendered at full opacity, stacked.

- `@once-ui-system/foundations` was declared in core's **`dependencies`** as
  `workspace:*`. `pnpm publish` rewrites that protocol to the depended-on package's
  literal version, so the packed tarball declared a hard runtime dependency on
  `@once-ui-system/foundations@2.0.0-alpha.0` — an unpublished package. Every
  `npm install @once-ui-system/core` would have failed with E404, and a stable
  release would have pinned consumers to an alpha. Core has no runtime import of
  foundations (the build inlines its SCSS/CSS into `dist`), so it moves to
  `devDependencies`, which consumers never install. A new
  `publishable-dependencies.test.ts` fails on any workspace-protocol or pre-release
  range in `dependencies`; `publint` and `arethetypeswrong` both pass on the broken
  tarball, because they inspect the package's own structure rather than whether its
  dependency graph resolves.

### Added

- **`ThemeSwitcher` gains `collapsed`.** The control shows only the active theme
  and reveals the rest on hover or focus, for headers and footers where it has
  to be reachable from every page without spending three slots on itself.

  It stays a real toggle group rather than a hover trick: every option keeps its
  tab stop (collapsed with `max-width: 0`, not `display: none`), `:focus-within`
  opens the group so a keyboard visitor can reach all three, and any device
  without hover gets the expanded group from the start — otherwise the only way
  in would be to tap the visible button, which would have already changed the
  theme. The width transition is the only motion and `prefers-reduced-motion`
  removes it.

  ```tsx
  <ThemeSwitcher collapsed />
  ```

- **`focusRing` on `Input` and `Textarea`.** A field draws no focus ring —
  deliberately, that borderless native look is the point — but that leaves a
  keyboard user with nothing to go on, while `Card` and `SmartLink` in this
  same library do show one. `focusRing` opts a field in, using the same
  outline as the `.focus-ring` utility so it matches every other focusable
  thing on the page. Off by default, so nothing changes unless asked. It
  shows on a mouse click too: `:focus-visible` always matches a field that
  takes keyboard input, however that field was focused.

  Not available on `Select`, and omitted from its props rather than accepted
  and ignored: `Select` moves focus off the trigger and into the dropdown, so
  the trigger is not the focused element for most of the interaction and a
  ring keyed to it would light on first focus and then go out with the menu
  still open. Giving `Select` a focus ring means tracking focus across the
  whole control first.

- **`StylePanel` is composable, and its state can be host-owned.** The panel had
  been forked twice — once in Magic's site editor, once on Studio's brand page —
  and both forks diverged on the same three axes, so those are the ones it opens
  up. Every row and group is reachable as a part (`StylePanel.Brand`,
  `StylePanel.Page`, and so on) and the default `StylePanel` is a plain
  composition of them, so a host needing a different arrangement composes the
  parts inside `StylePanel.Root` instead of reimplementing them; one keeping the
  default arrangement hides parts of it with `visibility`. Passing `value` and
  `onChange` takes ownership of the state — the panel then writes nothing to
  `ThemeProvider`, `DataThemeProvider` or storage, and `onChange` receives both
  the whole state and just the keys that changed, the latter being what a caller
  sends to a server. Every row takes a `label` and every group a `title` and
  `description`: a node replaces the default, `false` drops it.
- **`ThemeProvider` takes `persistence`.** `"local"` (the default, unchanged),
  `"none"`, or an adapter that routes storage elsewhere, such as a database.
  `get` stays synchronous because it runs during hydration, where an await would
  show a flash of the wrong theme; `set` and `remove` may return promises.
- **Body text scales without touching headings.** `data-body-size` and
  `data-body-line-height` drive `--font-size-body-multiplier` and
  `--line-height-body-multiplier` — five steps (90–110) and four (90–120)
  respectively, read as percentages. Both multipliers already existed and nothing
  exposed them; `data-scaling` covers the root size, this covers running text.
  `StylePanel`'s new body-text group is opt-in.
- **`generateColorScheme` and `schemeAlphaVariants`.** Studio's brand page has
  had a scheme generator for a while and it already worked in OKLCH internally;
  it moves to core so every app gets it, without chroma-js — the conversions are
  about forty lines of published matrices, and core having just shed react-icons
  is no place to take a dependency for colour maths. One thing changes on the way
  across: holding chroma fixed while lightness climbs asks for a colour that does
  not exist at the light end, and converting that clamps R, G and B separately,
  shifting the hue as it clips. Reducing chroma until the colour fits instead
  cuts the worst error against the built-in schemes from 0.168 to 0.110 OKLab
  ΔE, and about five-fold on the lightest steps. Seventeen tests regenerate each
  built-in scheme from its own step 600 and assert the worst step stays in
  tolerance.
- **`Select` dropped the `className` it was given.** The caller's class sat
  inside `classNames`' object argument, where clsx reads a key as the class
  and its value as a condition — so a truthy `className` put the literal
  string `"className"` on the element and the caller's own class never
  reached the DOM at all.

- **Browser autofill left the label on top of the filled text.** Autofill
  fires no focus, blur or change event, so nothing in `Input` or `Textarea`
  ever learned the field had stopped being empty — the same overlap as the
  `defaultValue` case below, on the one path a user cannot work around by
  clicking into the field. The one thing the browser does emit is an
  animation: an inert keyframe hangs off `:-webkit-autofill` and the
  components listen for it by name, so the label floats the moment the
  browser fills the field. A consumer's own `onAnimationStart` is chained
  rather than dropped.

- **A prefilled field rendered its label on top of its value.** `Input` and
  `Textarea` derived `isFilled` from `props.value` alone, so an uncontrolled
  field — `defaultValue`, which is how a settings form normally renders saved
  data — never floated its label: a profile form came up with every prefilled
  row overlapped at once, and only corrected itself field by field as the user
  focused and blurred each one. `isFilled` is seeded from `defaultValue` too,
  and the effect that syncs it now ignores an `undefined` value instead of
  clobbering that seed back to false on the first render. Browser autofill is
  still not covered — it fires neither focus nor blur — and wants the float
  keyed off CSS rather than React state.

- **The AI spec lists `iconNames`.** `IconName` reached it as an opaque type
  name, so an agent had no way to know what exists and guessed — which is exactly
  how those fifteen example blocks came to name icons that render as nothing.
- **The AI spec resolves the types its props name.** `series: SeriesConfig |
  SeriesConfig[]` pointed at a shape `spec.json` never defined, so the chart API
  was visible but not usable: two clean-context agents hit it independently and
  reverse-engineered the row shape from an example instead. `types` now resolves
  to a fixed point — a shape's own fields name further types, and those are
  exactly the ones needed next — and carries object shapes and aliases beside
  the string unions it already had, 25 entries to 93. `DataPoint` comes with its
  `[key: string]` index signature, which is where a chart's series keys actually
  live and which reading only property signatures had dropped. Resolution goes
  through the type checker rather than the syntax, so `Omit<...>` and `extends`
  resolve to the fields a type has rather than to nothing. Three cases are
  deliberately not inlined: a component's own props say `"Avatar props"` and
  point at the entry that already lists them; a type over 40 fields (because it
  extends a component's whole surface) falls back to its own declared members;
  and `FlexBreakpointProps` lists the 71 prop names that accept a breakpoint
  object, which is the question that type is asked, rather than sixty lines of
  declaration text. A test asserts no prop names a type the spec cannot resolve.
- **The spec preferred a vendored type over ours when the names collided.**
  recharts ships its own `DotsProps`, and indexing `node_modules` for types like
  floating-ui's `Placement` let it shadow `Background`'s — which then dropped out
  entirely, since a vendored type is only ever emitted as a string union. A name
  declared in both places now resolves to ours.
- **The CSS API-surface snapshot recorded a selector that does not exist.**
  Sass keeps `/* */` comments in its output and the extractor matched raw text,
  so a comment in `theme.scss` mentioning `[data-scaling]` was snapshotted as
  part of the public selector surface alongside the four real
  `[data-scaling="90"]`-style rules. Comments are stripped before extraction,
  and the snapshot picks up the nine `data-body-size` / `data-body-line-height`
  selectors that `bodySize` and `bodyLineHeight` had added without it — the
  guard had been failing since the foundations extraction.
- **The generated AI artifacts depended on the checkout's line endings.** A
  multi-line object default (`Fade`'s `pattern`, `RadialGauge`'s `angle`) kept
  its source newlines verbatim, so the committed JSON read `{\r\n ... }` when
  regenerated on a CRLF checkout and `{\n ... }` on an LF one and flip-flopped
  between machines. Defaults are collapsed the way type text already was, and a
  test asserts no artifact carries a carriage return.
- **`KbarItem` and the `MegaMenu` types are exported.** Components took them as
  props but consumers could not name them.
- **`Logo` takes per-theme sources.** `icon` and `wordmark` now accept
  `{ light, dark }` as well as a plain string, so one element covers both
  themes instead of two rendered side by side with the `light` and `dark`
  props hiding one of them. A row of four client logos was eight elements and
  two places to keep in sync for every change; it is now four and one. Both
  assets are rendered and CSS picks, rather than reading the theme at runtime —
  that keeps `Logo` server-renderable and avoids a flash of the wrong mark on
  first paint. Plain strings are unchanged, and the whole-element `light` /
  `dark` props still work for gating a logo to one theme deliberately.
- **`Book`** — a book with a real 3D cover: perspective on the wrapper, a
  `preserve-3d` context shared by cover and page block, and pages hinged onto
  the cover's right edge, so the hover turn reads correctly from any angle
  rather than only head-on. Motion is hover-gated and disabled under
  `prefers-reduced-motion`; on touch the cover stays square-on. Links through
  `ElementType`, so it routes via the adapter like every other core link.
- **`MediaAudioPlayer`** — play/pause, a scrubbable progress bar and
  elapsed/total time, the audio counterpart to `MediaVideoPlayer` and imported
  from the same `./components/*` subpath rather than the root barrel. It takes
  an `onTimeUpdate` callback so a caller can synchronise something with
  playback — narration highlighting, a transcript, chapter markers — without
  the player needing to know what is being synchronised.
- **`Card` takes `selected`.** Picking one card out of a set — a plan, a
  template, an option in a multi-select list — was every app repainting the
  border and background by hand, each landing on slightly different tokens. The
  prop paints both from the brand scheme, keeps them through hover (the hover
  rule out-specified the background utility class, so a hand-rolled selected
  card went neutral the moment the pointer touched it), and, on a card that is
  actually clickable, announces the state as `aria-pressed`. Both colours are
  defaults: pass `background` or `border` to override either.
- **`Effect`** — one slot for the interchangeable ambient layers. `BlobFx`,
  `MatrixFx`, `WeatherFx`, `Particle` and `CelebrationFx` all paint a
  full-bleed decorative surface behind their content and are, in practice,
  alternatives to each other; swapping one for another meant changing an import
  and rewriting the positioning. `<Effect type="matrix" />` picks between them
  by value, so a template can expose its aesthetic as a single setting, and
  `type="none"` renders the content with no layer at all. `colors` and `speed`
  are shared across the set (`Particle` takes the first colour, `blob` is
  seeded rather than timed); per-effect blocks — `matrix={{ ... }}`,
  `weather={{ ... }}` — configure one without disturbing the others, so all of
  them can be set up front and still switched with one prop.
- **`ai/layouts.md`** — application shells for the harness, where `recipes.md`
  covers decoration. Three: a dashboard whose pane scrolls rather than its
  document, a data-driven nav, and a two-pane editor with a timeline. Each is the
  shape a working product converged on, and the notes say which values matter —
  `dvh` not `vh`, the sticky offset matching the header, `overflowY` on the
  panels rather than the SplitView. All three also ship as
  `ai/examples/app-shell.tsx` so `pnpm typecheck` covers them: a renamed prop
  breaks the recipe instead of leaving it quietly wrong.
- **`NavItem`, `NavGroup` and `selectNavHref`** — the two rows a product
  sidebar is made of. Every product on Once UI grew its own: Aveiro's is 566
  lines, the docs' 456, Frametic's 52, and all three converged on the same
  grammar — a link that knows whether it is the current page, and a collapsible
  group of those indented behind a vertical rail. `NavItem` carries the icon,
  the label and either a capped count or an unread dot; `NavGroup` is the
  accordion and the rail, uncontrolled until you pass `open`.
  They are rows, not a sidebar: headers, footers, org switchers and storage
  meters differ per product and stay the host's to compose.

  `selectNavHref` is the part worth taking rather than writing again.
  `pathname === href` misses a nested route and `startsWith` lights the parent
  up alongside its child; the answer is the longest href that matches, and it
  existed in exactly one repo.
- **`Scrubber`** — a playhead over time, extracted from Scenetic's editor. With
  no tracks it is a seek bar; with tracks it is an editor timeline: stacked
  layers of blocks sharing one playhead, each selectable, movable and
  trimmable, with pointer events throughout so it works with a finger as well
  as a mouse, and a `role="slider"` track so the playhead is reachable without
  one. It is deliberately not `Timeline`, which lays out a sequence of steps
  down the page — the two were the same word for unrelated things, which is
  why this one is named for the gesture instead.

  Editing is offered, not applied: `onBlockChange` reports absolute times
  clamped to the timeline and measured from where the gesture started (not
  accumulated per pointer move, so a block cannot drift away from the pointer
  over a long drag), and the block renders wherever the caller puts it. A
  minimum length, overlap rules and snapping stay with the application, and
  refusing a change is simply not applying it. `onGestureStart` fires once per
  drag, which is one undo entry per gesture rather than one per pointer move.
  `onChange` and `onSelect` are both DOM handlers on the inherited
  `HTMLAttributes`, so they are omitted and redeclared — the same resolution
  the rest of 2.0 uses for `checked`, `size` and `prefix`.
- **`Setting`, `SettingGroup`, `SettingAxes` and `InfoTip`** — the settings row
  that Aveiro, Frametic and Scenetic had each grown a private copy of. Label
  (with an optional hover explainer and description) on the left, one control on
  the right, in a bordered row that stacks into a panel. Aveiro's version took
  every control as a typed prop — `switch`, `slider`, `dropdown`, `media` — so
  the component had to know about every control that would ever sit in it; this
  one takes the control as children and composes with anything, including
  controls that do not exist yet. `SettingGroup` nests sub-settings *inside* its
  box so the relationship survives a long scrolling panel, and `SettingAxes`
  carries the axes of one property side by side rather than as two rows that
  read as unrelated settings.
- `LayoutProvider` is now also exported from `@once-ui-system/core/next`, with the
  Next adapters pre-installed. It makes the adapter migration a single import-path
  change rather than a new provider in the tree, and it is what a codemod can apply
  mechanically. `NextAdapterProvider` is unchanged and still exported for apps that
  compose their own adapters.
- **Core installs and runs without Next.js.** `next` (along with `sass` and
  `sharp`) is now an optional peer dependency, and the last runtime `next/*`
  imports are gone: `Schema` emits a plain `<script type="application/ld+json">`
  instead of `next/script`, `server/og-utils` returns a standard `Response`
  instead of `NextResponse`, and `Meta.generate` declares its own return type
  rather than importing Next's `Metadata`. The only file in the package that
  touches `next/*` is the opt-in `@once-ui-system/core/next` adapter, and the
  framework-boundary test now pins the allowlist to that one file.

  Verified by packing the tarball and server-rendering `SmartLink`, `Button`,
  `Media`, `Row`, `Column`, `Text` and `Schema` in a React app with no `next`
  in `node_modules`.

  Next.js apps are unaffected in every respect except the adapter step above —
  the peer range is unchanged when Next *is* present.

- `@once-ui-system/foundations` — tokens, styles, and token-value types extracted
  into their own package (RFC Phase 1). It is **not published to npm** and is not a
  dependency of this release: core consumes it at build time only and inlines its
  SCSS/CSS into `dist`, so every existing import and CSS entry
  (`@once-ui-system/core/css/tokens.css`) keeps working and consumers install
  nothing new. Publishing it — so a non-React consumer can adopt it directly, and
  as the base the planned Tailwind token bridge maps onto — is a separate decision
  on its own timeline.
- Package-contract and boundary test infrastructure (RFC Phase 0): `check:package`
  (publint + arethetypeswrong), the exports-integrity test, a framework-boundary
  guard (core may not import `next/*`), CSS API-surface snapshots, token
  custom-property/attribute-selector snapshots, and seed interaction tests.

### Changed

- **Agent guidance.** `ai/rules.md` gains a rule on proportion — two columns in
  a row finish at roughly the same place, and the fix for a half-empty column is
  content in the thin side, not more whitespace. `ai/recipes.md` gains the
  reveal-on-hover pattern with the three rules that keep it accessible, and the
  matching anti-pattern.

- **Spacing utilities are generated, not typed out.** `scss/styles/` was 5,789
  lines of hand-written classes with not one loop in the whole directory —
  every `.p-16`, `.mt-24` and `.g-8` written out in full, `spacing.scss` alone
  1,504 lines of it. The cost was never the typing; it was that a
  hand-maintained matrix drifts silently. Every spacing family carried all 23
  tokens except `mx`, which was missing 48 and 56, and nobody reading 1,504
  lines was going to notice. The matrix now lives in
  `scripts/utilities.spec.mjs` and `scss/styles/spacing.generated.scss` is
  emitted from it — 15 families × 23 tokens, plus the two `g-horizontal--1` / `g-vertical--1` hairline
  helpers that take a child selector and so stay stated explicitly.

  Verified equivalent rather than assumed: comparing the compiled declarations
  of the old and new files selector by selector gives 343 shared rules, **zero
  declaration mismatches**, nothing dropped, and exactly two additions —
  `.mx-48` and `.mx-56`, the drift. The CSS API-surface snapshot, which guards
  all 809 public class names, shows the same two lines and nothing else.

  `position.scss` follows, and it is the clearer case: 1,548 lines because it
  wrote its matrix out five times, once for the base and once inside each of
  the four breakpoints. Generated it is one list of rules and a loop over the
  viewport steps. That file had not drifted — the compiled output matches rule
  for rule, inside every media query, 385 to 385, nothing added, nothing
  dropped, no declaration changed, and the compiled stylesheet is identical to
  the byte.

  Between them, 3,052 hand-written lines become a 94-line spec and a 119-line
  generator. `pnpm check:utilities` fails if the checked-in output does not
  match a fresh run, so it cannot drift from the spec that describes it, and
  `build` regenerates before compiling. A separate test pins the generator's
  breakpoint widths to `breakpoints.scss`, since a generator cannot read a Sass
  variable and the two stating different numbers would tear the layout
  mid-resize.

  With the scale in one place, two gaps in it closed. `--static-space-72`
  (4.5rem) had shipped as a token since the layout layer was written, with no
  utility class in any family and no entry in `StaticSpacingToken` — a step of
  the scale that existed in CSS and was unreachable from either the class names
  or the `padding=` prop. It is now in all three, adding 35 classes: fifteen
  spacing families and four offsets at each of the five viewport steps. A test
  pins `StaticSpacingToken` to the generator's token list in both directions,
  because a class with no token is dead CSS and a token with no class is a prop
  that type-checks and then does nothing.

  `breakpoints.scss` is generated from the same spec rather than pinned to it by
  a test. The widths were stated twice — once for the generator, once in Sass
  for the ten call sites that `@include` the mixins, core component modules
  included — and two copies of a number are a drift waiting to happen. It keeps
  its plain filename, since renaming it would churn every one of those call
  sites for nothing. Generating it changed not one byte of compiled output.

  `flex.scss` follows, and generating it surfaced a third gap — this one with
  teeth. `.<bp>-flex-show` is hidden by a base rule and revealed inside its own
  media query, so the pair reads as "show only at this width". `l`, `m` and `s`
  each had that base rule; `xs` did not, so `.xs-flex-show` was visible at
  every width instead of only the narrowest. Measured in Chromium across five
  viewports, the three siblings computed `none` above their breakpoint and
  `xs` computed `block` at all of them. The class name existed either way, so
  the class-name snapshot could never have caught it; only comparing the four
  rules side by side could, which is exactly what a matrix in a loop does and
  1,500 lines of hand-written CSS does not.

  Generated, that rule exists and the staircase is even. The fix changes
  rendering only for `xs={{ hide: false }}` used *without* a base `hide` —
  which was a silent no-op before — and the fleet's one call site pairs the
  two, so it was correct before and is correct now.

- **`.align-between`, `.align-around` and `.align-even` are gone.** They set
  `align-items: space-between` and its siblings, which are `align-content`
  values and not valid for `align-items`, so the browser dropped the
  declaration and computed `normal` — fifteen classes, counting breakpoints,
  that did nothing at all. Measured before removing them, and again after:
  nothing renders differently, because an element that used to get a class
  doing nothing now gets no class.

  `horizontal` and `vertical` keep their full unions. Which CSS property a
  value reaches depends on `direction` — on a row `horizontal` is
  `justify-content` and `vertical` is `align-items`, and on a column they swap
  — so the same value is meaningful on one axis and meaningless on the other.
  Across the fleet, 275 uses of a distribution value land on `justify-*` and
  work; exactly one lands on `align-*`, in Studio's `ThemeTile`
  (`<Column horizontal="between">`), and that one was already a no-op.

  `border.scss`, `background.scss` and `display.scss` follow, on the same
  terms: compiled rule for rule against the originals, inside every media
  query, with selector lists compared as sets so grouping order is not mistaken
  for behaviour. 124 to 124, 80 to 80, 94 to 94; nothing dropped, nothing
  added, and one declaration changed on purpose — `.radius-none` set
  `border-radius: none`, which the CSS parser rejects outright, so the class
  only ever worked by falling back to the initial `0px`. It says `0` now and
  renders exactly as it did.

  `grid`, `typography`, `color`, `shadow` and `size` complete the sweep, and
  turned up the last two gaps. Grid had the `xs-flex-show` bug at every
  breakpoint rather than one: none of `.l-grid-show`, `.m-grid-show`,
  `.s-grid-show` or `.xs-grid-show` had the base rule that hides them outside
  their own query, so a `Grid` told to show only at one width showed at all of
  them. And `.font-family-display` pointed at `--font-display`, which does not
  exist anywhere in the token layer, so the declaration was invalid and the
  class applied nothing — measured in Chromium, an element carrying it kept
  its inherited font while every sibling class applied the real one. Both
  display classes now read `--font-heading`, which `.font-display` already did.

  `global.scss` and `utilities.scss` stay hand-written. Eleven rules between
  them and not a matrix in sight; generating those would add indirection and
  save nothing.

### Breaking (continued)

- **`LayoutProvider` no longer takes a `breakpoints` prop.** The five steps are
  fixed: xs 480, s 768, m 1024, l 1440, and `xl` above all of them — `xl` was
  always `Infinity`, the base state rather than a media query, which is why no
  `.xl-` class has ever existed.

  This is what lets a responsive `Flex` be a server component. The utility
  classes carry those widths inside their `@media` queries, and a prebuilt
  stylesheet cannot honour a width an app picks at runtime, because `@media`
  does not read custom properties. Supporting both meant two code paths — CSS
  classes when an app's breakpoints matched the defaults, and a 450-line hook
  that read a React context and mutated `element.style` when they did not. The
  second could only run after hydration, so a responsive page was laid out at
  desktop widths in the server's HTML and corrected itself once JavaScript
  arrived.

  Both paths are now one. `useResponsiveClasses` is deleted, `isDefaultBreakpoints`
  is gone from the layout context, and `Flex` and `Grid` render on the server
  whenever every breakpoint value maps to a class — which is all of them except
  free-form sizes, rem numbers, the `style` escape hatch, and `xl`. The
  responsive layout is now in the first paint:

  ```html
  <div class="display-flex position-relative g-16 flex-row s-g-4 xs-g-4" id="gap">
  ```

  That also removes a conditional `useResponsiveClasses` call that sat behind
  an `if` with an eslint-disable on it — a rules-of-hooks violation that would
  have broken the moment the condition changed between renders.

  Only one app in the fleet passed custom breakpoints, and it was this repo's
  own dev harness. `MIGRATING.md` §7 covers the change.

### Fixed

- **`xl` completes the breakpoint scale.** It is the one min-width step,
  `(min-width: 1441px)`, and that is not an exception so much as the only
  honest reading: `xl` has always meant "above all the others" — the layout
  context resolves it as `Infinity` — so a max-width query cannot express it.
  As min-width it matches the context exactly at every width, with no sixth
  bucket invented for the widest screens and no change to what `xl` means.

  `ServerFlex` and `ServerGrid` now start their cascade at `xl`, as their own
  comment had claimed for as long as the code started at `l` and dropped it —
  which is why an `xl` object only ever reached the client component. It
  renders on the server like every other step now, and flows down into the
  narrower ones:

  ```
  <Flex gap="16" xl={{ gap: "4" }} />
  class="… g-16 xl-g-4 l-g-4 m-g-4 s-g-4 xs-g-4"
  ```

- **`Select` tracks focus across the whole control, and takes `focusRing`.**
  Focus moves off the trigger and into the dropdown during a normal
  interaction, so anything keyed to the trigger latched on and never came off.
  Traced in Chromium: `focusin INPUT`, `focusout INPUT -> BUTTON`, and then
  nothing at all while `document.activeElement` quietly became `body` — because
  picking an option removes the focused button from the document, and removing
  a focused element fires no `focusout`. No blur listener, on the trigger or
  the wrapper, can see that.

  Focus is watched at the document instead, on the two events that do fire:
  focus landing elsewhere, and a pointer going down elsewhere. Only mounted
  while focused, so an unfocused `Select` costs nothing. `focusRing` is back in
  `SelectProps` now that the state behind it is honest.

- **A token in a breakpoint prop did nothing.** `s={{ gap: "4" }}` is what the
  docs and every example teach, and it resolved to nothing at all: no `.s-g-4`
  class existed, `ServerFlex` emitted no breakpoint spacing classes, and
  `ClientFlex`'s inline path guards on `typeof value === "number"`, so the
  string fell through all three. Numbers worked, tokens did not, and neither
  said so. Measured in Chromium at 600px before the fix: gap stayed at its
  base 15px and padding at 22.5px; after, both resolve to the 4 token.

  The same hole ran wider than spacing. `ServerFlex` was already writing
  `.<bp>-opacity-*`, `.<bp>-z-index-*`, `.<bp>-transition-*`,
  `.<bp>-pointer-events-*`, `.<bp>-scrollbar-minimal`, `.<bp>-flex-<n>` and
  `.<bp>-flex-wrap` into the DOM, and not one of those classes existed — seven
  more families of breakpoint prop that reached the page as a class name with
  no rule behind it. They exist now.

  The utility sheet grows from 8.6 KB to 14.4 KB gzipped for the whole
  responsive matrix, which is the price of the props working at all.

### Removed

- **The field `focused` / `filled` styling, which never applied.** The rule was
  `.base.focused, .base.filled` — a compound selector needing all three classes
  on one element — but `focused` and `filled` went on the control, and on
  `Select` onto a wrapper, never onto `.base`. It could not match, and the
  border colour it set was the one `.base` already carried, so it was inert
  twice over. Measured in Chromium: the border is identical across empty,
  filled, focused and `Select`. Gone, along with the classes that fed it and
  `Select`'s `isFilled`, which had no call site to set it, its write-only
  `isFocused`, and a `findIndex` in `handleFocus` whose result was discarded
  under a comment promising a highlight it never set.

  Nothing changes visually. A field still shows no focus indicator by default;
  `focusRing` above is the way to ask for one.

### Changed

- **Fields sit their label and value 2px further apart at m, l and xl.**
  `--fld-gap`, the label-to-value distance in em of the value, was one ratio
  (0.25) for every size; m, l and xl now take 0.375 — 4px to 6px at m, 4.5 to
  6.75 at l, 5 to 7.5 at xl. The pair read tight once the label actually
  floated. xs and s are unchanged: their label is scaled down far enough that
  the base ratio still reads open. Field heights do not change — the ink block
  re-centres, so the label rises by half the increase and the value drops by
  half.
- Core no longer imports `next/*` at runtime. Next.js apps keep 1.8.x behavior by
  installing `NextAdapterProvider` from `@once-ui-system/core/next` in the root
  layout; without it the five components listed above fall back to plain DOM.
  Flipping peer dependencies stays a 2.0 concern.

### Changed (docs site, not published code)

- **`Input` had two `## Variants` headings**, one for the `variant` prop and one
  for the four components built on it, which put two identical entries in the
  page's own table of contents. The second is now `## Built on Input`.

- **`basics/structure` was 1,724 lines and four headings.** `## Flex` ran from
  line 12 to line 1,643, absorbing colour, radius, shadow, opacity, cursor,
  zIndex, position and text along the way — a prop reference wearing a concepts
  page's title, while `components/flex` and `components/grid` were 10-line stubs
  pointing back at it. Structure is 162 lines now and describes the model: two
  primitives, the page skeleton, gaps over margins, tokens, breakpoints. The
  reference moved to Flex and Grid, which are real pages with real tables —
  seven of them on Flex, 95 rows. The colour-usage examples the split would have
  dropped moved to `basics/color`, which documented the tokens but never how to
  apply them.
- **The chart pages document themselves now.** `lineChart`, `barChart`,
  `pieChart` and `lineBarChart` carried hand-written tables because the spec had
  nothing to generate from; with the generator fixed they resolve from it, so a
  renamed prop or a changed default cannot drift past them. Defaults come from
  the source rather than from whoever last edited the page. The gauges, which
  were already generated, gained the prose they were missing — the thing that
  made them look unfinished next to their neighbours. `data/setup` gained the
  full `ChartProps` table, which is where every chart's `...chart` row points.
- **Props tables can document a mixin.** `Flex` has 5 props of its own and 83
  across six shared mixins, so the layout pages needed those spelled out rather
  than collapsed into `...flex`. `<PropsTable mixin="SpacingProps" />` resolves
  from the same generated spec, a group at a time, and every other page keeps the
  short spread row. A component no longer lists a spread row pointing at itself.
- **Every page URL loses its `/once-ui/` prefix**, and the nav is restructured
  around it. The old paths 308-redirect from a generated map, so nothing that
  links to them breaks; `scripts/check-urls.mjs` fails the build on an internal
  link no redirect covers.
- **The changelog and roadmap pages are retired.** This file and `ROADMAP.md` are
  the source of truth, and the docs pages drifted from them; the changelog entry
  in the nav points at GitHub releases, which are generated from here.
- **Props tables are generated from `ai/spec.json`** rather than maintained by
  hand, so a table cannot go stale against the type it documents. A page can
  still override or append a row where the generated text needs help.
- **The home page is rebuilt around intent** — learn, or build — with a prompt
  library of copy-pasteable task prompts that point at the AI harness and the
  block catalog, and a curated twelve-component entry path for a first visit.

## [1.8.4] — 2026-08-28

Classified **patch** per [RELEASING.md](RELEASING.md): a single bug fix, no
API change of any kind. Cut from the tree that produced the published 1.8.3
rather than from `main`, so it carries none of the 2.0 architecture work in
flight on the release branch — the fix reaches `^1.8.x` consumers on their
next install, with nothing to migrate.

### Fixed

- `ThemeInit`: the inline theme-bootstrap script threw
  `ReferenceError: ThemeInit is not defined` on every page load in every consumer
  app. A `ThemeInit.displayName = "ThemeInit"` assignment had been injected *inside*
  the script's template literal (and the arrow function above it de-indented),
  so the emitted `<script>` referenced a module-scope binding that does not exist
  in the browser. The throw was swallowed by the script's own `try/catch`, which
  then hard-set `data-theme="dark"`.

  Effect: the script's whole point — applying the saved theme and style overrides
  *before* first paint — never ran. A visitor with `data-theme=light` saved got a
  dark flash on every navigation, and saved `data-brand`/`data-neutral` overrides
  flashed the config defaults until React hydrated and the provider corrected them.
  Present in source, so every published version carrying this file is affected.

  The `catch` fallback no longer hardcodes `dark` either: it resolves
  `prefers-color-scheme`, since forcing dark on a light-mode visitor is a worse
  failure than the one it is recovering from.

  A new `theme-init.test.tsx` parses *and executes* the emitted script against
  jsdom — asserting it references nothing from module scope, throws nothing, and
  actually applies saved theme and style overrides — so this class of corruption
  fails tests instead of shipping. Verified end-to-end in a consumer app: with
  a saved `light` theme and `cyan` brand on a dark-preferring OS, first paint went
  from `theme=dark, brand=blue` (plus the console error) to `theme=light,
  brand=cyan` with a clean console.

## [1.8.3] — 2026-08-26

Classified **patch** per [RELEASING.md](RELEASING.md): restores documented behavior
(broken subpath resolution) and AI-harness validity, with no API surface changes.

### Fixed

- The `./icons`, `./types`, and `./interfaces` subpath exports pointed at
  `dist/<name>/index.js` while the build emits `dist/<name>.js`, leaving all three
  unresolvable for every consumer (bundlers included) in the published 1.8.0–1.8.2.
  The exports map now points at the emitted files, and a new
  `package-exports.test.ts` fails on any exports path the build does not produce.
- The AI harness shipped in 1.8.2 was still stamped 1.8.1 (`ai/manifest.json`,
  `ai/catalog.json`, generated 2026-07-30). Artifacts are regenerated at 1.8.3, and a
  new `ai-manifest-sync.test.ts` enforces the AI-consumer rule from RELEASING.md —
  harness version must match package version — so this drift class now fails tests.
- `apps/docs/public/ai/` claimed to be "synced from @once-ui-system/core on build"
  but no sync step existed, so `docs.once-ui.com/ai/*` could serve stale or missing
  artifacts. A `sync-ai` script now runs before every docs dev/build.
- `DropdownWrapper` with `fillWidth`: the size middleware widened only the invisible
  floating container while the visible panel (`Dropdown`) stayed content-sized —
  on `-end` placements the panel rendered detached at the container's left edge,
  reading as broken positioning. The panel now fills the container.
- `DropdownWrapper` with `fillWidth`: removed the hidden 200px width floor
  (`Math.max(triggerWidth, 200)`). `fillWidth` now means exactly the trigger's
  width; small triggers no longer get a dropdown overhanging past their edge.
  Same class of fix as 1.8.2's removal of the 320px content-dropdown floor.

### Changed

- Backfilled changelog for 1.8.2 (below), which was published without an entry.

## [1.8.2] — 2026-08-02

Classified **patch**: single bug fix, no API surface changes. Published without a
changelog entry; backfilled in 1.8.3.

### Fixed

- Removed the forced 320px default min-width on content-sized dropdowns
  (`DropdownWrapper`), restoring content-driven sizing.

## [1.8.1] — 2026-07-30

Classified **patch** per [RELEASING.md](RELEASING.md): bug fixes restoring documented
behavior and AI-harness validity, with no API surface changes.

### Fixed

- `ai/gotchas.json` was invalid JSON in 1.8.0 — the `Icon.names` entry had lost its
  key line, so any consumer of the AI harness that parsed the file failed. Restored the
  key; the file now parses and all 21 gotcha entries are reachable.
- `Table`: corrected CSS module classes and design tokens (`--surface-background`,
  neutral borders, camelCase module classes aligned with `Table.tsx`) so sortable
  headers, column alignment, striped/hover rows, and sticky header render as intended.

### Changed (repo tooling, not published code)

- Biome configs migrated to the 2.5.6 schema (they trailed on 2.4.13 while the CLI was
  2.5.6), with git-ignore integration enabled and generated artifacts excluded from
  checks — lint now reports real findings in shipped source instead of noise from
  `dist/` and generated JSON. `apps/dev` and `apps/docs` got the missing
  `@biomejs/biome` devDependency so their `lint`/`format` scripts actually run.
- Removed dead ESLint remnants (`apps/dev/eslint.config.mjs`,
  `apps/docs/.eslintrc.json`, unused `eslint`/`eslint-config-next` dependencies) —
  Next 16 removed `next lint`, and all lint scripts already point at Biome.

### Security

- Patched 7 transitive dependency advisories via `pnpm.overrides` (`postcss`, `ws`,
  `flatted`, `yaml`, `immutable`, `fast-uri`, `@eslint/plugin-kit`), re-applied against
  the 1.8.0 lockfile, plus `sharp` pinned to `^0.35.3` (libvips CVEs; within the
  package's declared peer range). None of the package's own runtime dependencies were
  affected — see the triage entries in `ROADMAP.md` §5. Remaining audit findings are
  all app-level/dev major-version bumps (`next`, `vite`, `webpack`, `esbuild`,
  `brace-expansion` via minimatch@3), tracked as scoped follow-ups.

## [1.8.0] — 2026-07-29

Community PR [#115](https://github.com/once-ui-system/core/pull/115) (@divyanshudhruv),
the Prism grammar fix [#117](https://github.com/once-ui-system/core/pull/117), and the
release-integration fixes from [#120](https://github.com/once-ui-system/core/pull/120).
Classified **minor** per [RELEASING.md](RELEASING.md): new component props, `TextWeight`
widening, and a runtime dependency swap (`classnames` → `clsx`).

### Added

- `Dialog`: `flush` prop (full-bleed, headerless dialogs) and `hideClose` prop ([#115])
- `Checkbox` / `RadioButton`: `hoverable` prop to suppress the hover pulse ([#115])
- `CodeBlock`: `background` and `hideCode` props ([#115])
- `TextWeight`: new `normal` (400) and `medium` (500) variants with matching
  `--font-weight-display-*` tokens and `.font-normal` / `.font-medium` utilities ([#115])
- Per-component responsive breakpoint prop types (`FlexBreakpointProps`,
  `GridBreakpointProps`, `TextBreakpointProps`, …) ([#115])
- `unoptimized` prop on image-rendering components (`Carousel`, `CompareImage`,
  `OgCard`, `Swiper`) ([#120])

### Fixed

- `Checkbox` / `RadioButton`: SSR hydration mismatches — ids now come from `useId()`
  instead of `Math.random()` ([#115])
- `RadioButton`: unchecked border visible in dark mode ([#115])
- Charts (`BarChart`, `LineChart`, `LineBarChart`, `PieChart`): empty charts no longer
  collapse to zero height ([#115])
- `CodeBlock`: Prism grammars now resolve for `md`, `mdx`, `dockerfile`, and shell
  aliases (`sh`/`shell`/`zsh`); plain-text languages no longer warn ([#117])
- `ScrollLock`: regression fix from release integration; the four long-standing
  jsdom test failures (`Dialog` inert + `ScrollLock` wheel) now pass — full suite
  green at 92/92 ([#120])
- Sass deprecation warning from an unused `@import` in `Toaster.module.scss` ([#115])

### Changed

- `classnames` replaced with `clsx` (identical API, smaller bundle) ([#115])
- Package `exports` map: `types` conditions added on all subpaths (`types` first,
  `import`/`require` preserved — the interim `require` drop was caught in review and
  restored in [#115]); CJS consumers unaffected
- Several components converted from `React.FC` to `forwardRef` ([#115])
- `DropdownWrapper` floating-ui sizing/flip behavior (affects `Select`, `DateInput`,
  `DateRangeInput`, `ContextMenu`, `EmojiPicker`, `MegaMenu`) ([#115])
- `DatePicker`: year picker layout simplified, default year range widened to ±25 ([#115])
- Runtime deps bumped within their majors: `@floating-ui/react-dom`, `date-fns`,
  `react-icons`, `recharts`; `sharp` peer range widened to allow `^0.35` ([#115])

[#115]: https://github.com/once-ui-system/core/pull/115
[#117]: https://github.com/once-ui-system/core/pull/117
[#120]: https://github.com/once-ui-system/core/pull/120

## [1.7.13] — 2026-07-25

- Agent harness discovery: `AGENTS.md` + `ai/manifest.json` shipped in the npm package
  as the authoritative entry point for AI-assisted code generation
- `fix(server)`: stopped re-exporting `./server` from the main package entry — first
  step toward isolating server-only code
- Security: XSS fixes in `Schema` JSON-LD output and `CodeBlock` diff rendering
- Restored `DropdownWrapper`'s `isOpen` prop for backward compatibility
- Docs fixes across the documentation site

## [1.7.0] — 2026-05-06

First community-driven release. Highlights (full notes on
[GitHub](https://github.com/once-ui-system/core/releases/tag/v1.7.0)):

- Recharts, PrismJS, CompressorJS and Sharp became optional/peer dependencies
- New components: `ScrollContainer`, `SplitView`, `Modal`, `BlobFx`, `FadingLettersFx`
- Size and variant expansions across `Button`, `IconButton`, `ToggleButton`, `Input`,
  `Textarea`; `Media` video controls
- Versions 1.7.1–1.7.12 shipped to npm without GitHub releases; their contents are part
  of the Week 4 reconciliation

## [1.6.0] — 2026-02-03

- `Flex`/`Grid`: CSS-value size props, `translateX/Y`, numeric REM spacing, `border`
  boolean shorthands
- New utilities: `ScrollLock`, `ThemeInit`
- `Heading`/`Text`: `family` prop
- Full notes on [GitHub](https://github.com/once-ui-system/core/releases/tag/v1.6.0)

## Earlier

See [GitHub releases](https://github.com/once-ui-system/core/releases) for 1.5.x and
older.
