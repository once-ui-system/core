# Once UI — application layouts

Recipes for the shells a product sits inside, as opposed to the decoration in
`recipes.md`. Each is the shape a working product converged on, not a sketch.

Use them verbatim, then adjust. The values that look arbitrary usually are not —
the notes say which ones matter and why.

Recipes 1–3 compile: they are also `ai/tooling/examples/app-shell.tsx`, which `pnpm
typecheck` covers, so a renamed prop breaks the recipe rather than leaving it
quietly wrong.

## 1. App shell with a sidebar

Core's `Sidebar` family is the frame: never hand-build one from a sticky
`Column`, a `Drawer` and your own collapse state. It owns the width, the
resize handle, the fold to an icon rail (⌘B, kept in a cookie) and the phone
drawer. Mount it once, in the `layout.tsx` of the routes it frames.

```tsx
<SidebarProvider persist="app" defaultWidth={saved.width} defaultCollapsed={saved.collapsed}>
  <Row fillWidth height="100dvh" padding="8" gap="8">
    <Sidebar aria-label="Workspace" expandOnHover>
      <SidebarHeader>
        <Row fillWidth gap="4" vertical="center">
          <Column flex={1} minWidth={0}>
            <WorkspaceSwitcher items={workspaces} value={workspace} onValueChange={setWorkspace} />
          </Column>
          <SidebarTrigger icon="sidebar" />
        </Row>
      </SidebarHeader>
      <SidebarContent>
        <SideNav nav={nav} pathname={pathname} />
      </SidebarContent>
      <SidebarFooter>
        <Nav density="compact" aria-label="Account">
          <NavItem icon="help" label="Help" href="/help" />
          <NavItem label={user.name} href="/account" prefix={<Avatar size="xs" src={user.avatar} />} />
        </Nav>
      </SidebarFooter>
    </Sidebar>
    <Column as="main" flex={1} minWidth={0} overflowY="auto" horizontal="center"
      background="surface" border radius="l">
      <Row hide s={{ hide: false }} fillWidth padding="8"><SidebarTrigger /></Row>
      <Column maxWidth="xl" gap="m" paddingX="24" paddingY="32" fitHeight>{children}</Column>
    </Column>
  </Row>
</SidebarProvider>
```

- **The look:** the workspace switcher and the fold button on top, flat
  groups split by `Line`s in the middle, help and the account at the foot.
  Folded, it is an icon rail; `expandOnHover` peeks it open over the page.
- **Remember it:** `saved = parseSidebarCookie(cookies().get(sidebarCookieName("app"))?.value)`
  on the server, so the first paint has the right width.
- **The pane scrolls, not the page:** `height="100dvh"` on the row and
  `overflowY="auto"` on `main`; `minWidth={0}` lets wide tables scroll inside it.
  `background="surface"` + `radius="l"` makes the content a panel on the page.
- **Phones:** below `s` the Sidebar is a left drawer with the same children;
  the `SidebarTrigger` in `main` opens it and following a link closes it. An
  app used on a phone instead puts its four main places in a `TabBar` at the
  end of `main`, a `TabBarSidebarTrigger` ("More") last, and
  `mobileSide="bottom"` on the Sidebar.
- A top bar is optional: breadcrumbs and a Search button that opens `Kbar`
  (`open`, `onOpenChange`) go at the top of `main`.

## 2. Data-driven navigation

```tsx
const current = selectNavHref(pathname, nav.flatMap((s) => s.items.map((i) => i.href)));

<Nav density="compact" tone="brand" aria-label="Product">
  {nav.map((section, index) => (
    <Fragment key={section.key}>
      {index > 0 && <Line marginY="4" background="neutral-alpha-weak" />}
      {section.items.map((item) => (
        <NavItem key={item.href} href={item.href} icon={item.icon} label={item.label}
          badge={item.badge} selected={item.href === current} />
      ))}
    </Fragment>
  ))}
</Nav>
```

- **`selectNavHref`, once for the whole tree,** over `===` or `startsWith`:
  it returns the longest matching href, so `/settings/billing/42` lights
  Billing and not Settings too.
- **Flat sections split by lines** read faster than nested groups. A section
  that needs its own name is a `NavGroup` (`label`, `icon`,
  `defaultOpen={items.some((i) => i.href === current)}`) whose child items
  take no icon; in the rail it is its icon, and a click opens its rows in a
  menu.
- Every row has an `icon`: the rail shows only icons, and the label becomes
  its name. `tone="brand"` tints the current row; `density="compact"` is 32px rows.

## 3. Editor shell

Two panes, an inspector and a timeline — the shape of a video editor, a page
builder, a diff view. The `editor` bundle's gold example is the whole page
around it: toolbar, layer list, canvas, inspector and a working timeline.

```tsx
<Column fill>
  <Row fillWidth flex={1} minHeight={0}>
    <SplitView
      flex={1}
      leftPanel={<Column fill overflowY="auto">{/* layers, blocks, files */}</Column>}
      rightPanel={<Column fill overflowY="auto">{/* canvas, preview */}</Column>}
      defaultSplit={0.28}
      minSplit={0.2}
      maxSplit={0.6}
      collapseBelow="s"
      defaultPanel="right"
      labels={{ left: "Layers", right: "Canvas" }}
    />
    <Column width="18rem" overflowY="auto" borderLeft m={{ hide: true }}>
      {/* inspector; below m, a Drawer */}
    </Column>
  </Row>
  <Scrubber
    duration={duration}
    value={time}
    onValueChange={setTime}
    tracks={tracks}
    ruler
    onGestureStart={pause}
  />
</Column>
```

- **The panes' row is `flex={1} minHeight={0}`, not `fill`.** `fill` is 100% of
  the shell, so the header and timeline push past the viewport and the
  timeline's last track falls off the bottom.
- **`overflowY="auto"` on each panel, not on the SplitView.** The divider needs
  the container to stay put while the panes scroll independently.
- **`collapseBelow` + `labels`.** Below the breakpoint the split becomes tabs, and
  `labels` is what they say. Without it the tabs are unlabelled. `defaultPanel="right"`
  opens a phone on the canvas, the work, rather than the layer list.
- **`onGestureStart` pauses playback.** Scrubbing while playing fights the
  playhead — the drag sets a time, playback immediately moves it.
- **A third pane sits beside the SplitView, not in a tab.** SplitView splits
  two; the inspector is a `width="18rem"` Column (a string: `width={18}` is
  18 px) and the SplitView takes `flex={1}`, the rest. `fill` there would claim
  100% and squeeze the inspector. Below `m` it hides and opens in a `Drawer`.
- **The timeline is a sibling of the split, not inside it.** It spans every pane,
  and putting it in one makes the divider drag it.

## 4. App header on a phone

A header that only wraps leaves the avatar orphaned on a line of its own. On
a phone it is three rows: logo and account, then search, then the primary
action at full width.

```tsx
<Column fillWidth gap="12" paddingX="16" paddingY="12">
  <Row fillWidth vertical="center" gap="16">
    <Logo icon="/logo.svg" href="/" />
    <Row flex={1} s={{ hide: true }}>{search}</Row>
    <Row s={{ hide: true }}><Button prefixIcon="plus">New booking</Button></Row>
    <Avatar value="AP" size="s" style={{ marginLeft: "auto" }} />
  </Row>
  <Column hide s={{ hide: false }} fillWidth gap="8">
    {search}
    <Button fillWidth prefixIcon="plus">New booking</Button>
  </Column>
</Column>
```

- `search` is one element, `<Input id="search" size="xxs" label="Search"
  prefix={<Icon name="search" size="xs" />} />`, placed once per layout; only one
  of the two rows is ever shown.
- `marginLeft: "auto"` keeps the avatar at the right edge on every width.

## 5. Plan or map canvas

Floor plans, seat maps and site maps are inline SVG, not absolutely
positioned boxes. A `viewBox` at 100% width fits any screen; a fixed-width
canvas clips on a phone. Give the canvas no `minWidth`: it scales with its box. Fixtures stay neutral, with one accent for state.

```tsx
<Column fillWidth background="surface" border radius="l" padding="16">
  <svg viewBox="0 0 800 500" width="100%" role="group" aria-label="Floor plan"
    style={{ display: "block", height: "auto" }}>
    <rect width="800" height="500" fill="var(--neutral-background-weak)" />    {/* floor */}
    <rect x="24" y="24" width="240" height="32" fill="var(--neutral-solid-medium)" /> {/* bar */}
    <rect x="0" y="0" width="800" height="8" fill="var(--neutral-alpha-strong)" />  {/* window wall */}
    {tables.map((t) => (
      <g key={t.id} className={styles.item} tabIndex={0} role="button"
        aria-label={`Table ${t.label}, ${t.seats} seats`} aria-pressed={t.id === selectedId}
        onClick={() => setSelectedId(t.id)}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelectedId(t.id); } }}>
        <circle className={styles.ring} cx={t.x} cy={t.y} r={50} fill="transparent" strokeWidth={4}
          stroke={t.id === selectedId ? "var(--brand-solid-strong)" : "none"} />
        <circle cx={t.x} cy={t.y} r={36} fill={`var(--data-${zoneColor[t.zone]})`} />
        <text x={t.x} y={t.y} textAnchor="middle" dominantBaseline="central"
          fill="var(--neutral-on-background-strong)">{t.label}</text>
      </g>
    ))}
  </svg>
</Column>
```

```css
/* canvas.module.css */
.item { cursor: pointer; outline: none; }
.item:focus-visible .ring { stroke: var(--neutral-on-background-strong); stroke-dasharray: 6 4; }
```

- **Hit size.** Every item is at least 44px across at a 360px-wide phone:
  `44 * viewBoxWidth / 360` units (about 100 in an 800-wide plan). The
  transparent `ring` circle carries the hit area when the drawing is smaller.
- **Fixtures in distinct fills.** Floor, walls, bar and windows each take their
  own neutral (`background`, `solid`, `alpha`), so they never read as seats.
- **Groups from the categorical palette.** A zone, section or table type is a
  `var(--data-{name})` colour (`blue`, `emerald`, `orange`, `violet`…), which
  `DataThemeProvider mode="categorical"` defines in both themes. Name each
  group in a legend too, so colour is never the only cue.
- **Focus is drawn in CSS.** SVG elements take no `outline`; the
  `:focus-visible` rule draws the ring, distinct from the brand selection ring.

## 6. Selection with a details panel

A selected item gets a brand ring and a raised fill: `border="brand-medium"
background="brand-alpha-weak"` on a row or tile, the brand `ring` on a canvas
item. Its details sit beside the list or canvas on desktop, and in a `Drawer`
from the bottom on a phone.

```tsx
const { maxWidth } = useLayout();
const phone = maxWidth("s");

<Row fillWidth gap="24">
  <Column flex={1}>{/* list or canvas */}</Column>
  <Column s={{ hide: true }} width={320} fitHeight position="sticky" top="24"
    background="surface" border radius="l" padding="24" gap="16">
    {selected ? <Details item={selected} /> : <Text onBackground="neutral-weak">Select a table to see its details.</Text>}
  </Column>
</Row>
<Drawer open={phone && Boolean(selected)} onClose={() => setSelectedId(null)} side="bottom" title={selected?.label}>
  {selected && <Details item={selected} />}
</Drawer>
```

- One `Details` component, two homes: the panel and the drawer never drift apart.
- The empty panel says what to do, so the column is never blank.

## Anti-patterns

- A dashboard with no scrolling pane — the whole document scrolls and the nav
  leaves with it.
- `100vh` in an app shell. Use `100dvh`; `vh` is wrong on mobile the moment the
  browser chrome shows or hides.
- A sticky sidebar without `fitHeight` — it stretches to the row and the sticky
  never engages.
- A mobile menu built from an absolute `Column` and a `zIndex`. Use `Drawer`.
- `pathname === href` or `startsWith` for nav selection. Use `selectNavHref`.
- Icons on both a NavGroup and its children — two columns of icons, no hierarchy.
- `overflow` on the SplitView instead of on its panels — the divider stops
  tracking the pointer.
- A floor plan or map at a fixed pixel width — it clips on a phone. Use an SVG
  `viewBox` at 100% width.
