# @once-ui-system/blocks

Compositions built from Once UI's primitives: `Banner`, `Book`, `LogoCloud`,
`ScrollToTop`, `StylePanel` (with `useStylePanel`, and its sections as named
exports: `StylePanelRoot`, `StylePanelBrand` and the rest) and `StyleOverlay`. Until 3.0
they were part of `@once-ui-system/core`; they are built on it and take it as a
peer.

```sh
npm install @once-ui-system/core @once-ui-system/blocks
```

```tsx
import { StylePanel } from "@once-ui-system/blocks";
```

## Family footer

`FamilyFooter` is the footer a family of products shares: the brand's own band
and link columns, then "More from Dopler" (closed until opened, then one row
with a tile per live sibling, each with its flat mascot, from `familyProducts`)
and the "A product by Dopler" bar. `layout="card"` puts the family row first and
everything else in one bordered card. Pass `current` so the
product leaves itself out and each sibling link carries `ref=<current>-footer`.

```tsx
import { FamilyFooter } from "@once-ui-system/blocks";

<FamilyFooter
  current="tavilio"
  brand={{ name: "Tavilio", tagline: "Websites and bookings for venues", action: { label: "Start free", href: "/signup" } }}
  columns={[{ title: "Product", links: [{ label: "Pricing", href: "/pricing" }] }]}
  legal="Dopler Kft."
/>
```

## Settings

`AccountSettings`, `SecuritySettings` and `OrganizationSettings` are the
profile, sign-in and organization settings every app grows, in one flow, and
`SettingsLayout` puts them in vertical tabs. They know nothing about auth: each
reads and writes through an adapter the app supplies, and a row shows only
when the adapter can do what it needs. `createDemoAccountAdapter()` and
`createDemoOrganizationAdapter()` keep everything in memory, for docs, tests
and demo mode; `settingsLabelsHu` is the Hungarian label set.

```tsx
import { AccountSettings, SecuritySettings, SettingsLayout } from "@once-ui-system/blocks";

<SettingsLayout
  sections={[
    { value: "profile", label: "Profile", icon: "person", content: <AccountSettings adapter={account} /> },
    { value: "security", label: "Sign-in & security", icon: "security", content: <SecuritySettings adapter={account} /> },
  ]}
/>
```

## Page sections

Eleven sections for site builders and landing pages: `HeroSection`,
`FeaturesSection`, `AboutSection`, `StatsSection`, `TestimonialsSection`,
`TeamSection`, `PricingSection`, `FaqSection`, `LogosSection`, `CtaSection` and
`ContactSection`. Each takes a `layout`, a `width` and its own fields, and
reads them defensively, so content an editor or a model stored renders as
written or not at all.

```tsx
import { Sections, sectionSchemas } from "@once-ui-system/blocks";

<Sections
  items={page.sections} // [{ id, type: "hero", props: { title, primaryLabel, primaryHref } }]
  resolveHref={(href) => `/de${href}`}
  renderCustom={(section) => section.type === "menu" && <Menu {...section.props} />}
/>;
```

`sectionSchemas` lists every section's fields, layouts and a sample as plain
JSON: draw an editor panel from it, or give it to a model to fill a page. Put
a site's colours and fonts around the sections with core's `StyleScope`.

## Landing kit

So two products don't get the same landing page, an agent plans the page
before it writes copy or code. It writes a `landing.plan.json`: the product's
world (where its work happens), one **structure** (a whole-page shape with its
own order, rhythm and frame), and each section with a layout that structure
allows. `checkLandingPlan` refuses the plans that make pages alike (the
starter plan, Stack's own order, one look repeated down the page) and a
structure the product can't fill; `LandingPage` draws the plan.

| Structure | Shape | From |
| --- | --- | --- |
| `scene` | One large framed stage with the product at work, then a few short sections | Aveiro 2.0 |
| `editorial` | A masthead, a very large headline, sections opened by a heavy rule and a label | The brand-world bench winner |
| `document` | Numbered clauses under hairlines, a signature block at the end | Sigilio |
| `cinema` | Dark and full-bleed, scenes with credits-style titles, closing on the credits | Frametic |
| `tour` | A walkthrough told in scroll: the steps pass while the picture holds | Tavilio |

### Presets and motion

A preset is three words, one per axis: **world** (the effects, palette and
theme: `interstellar`, `abstract`, `paper`, `nature`, `signal`, `stage`),
**purpose** (the structure: `product`, `app`, `documentation`, `launch`) and
**rendering** (how it is drawn: `realistic`, `cartoon`, `abstract`,
`typographic`). `once-ui landing plan --preset interstellar,documentation,realistic`
writes a first draft; every line left to write is marked ✎ and the check
refuses the plan until none are.

The plan's `motion` fills five slots, and the structure decides where each
sits: **stage** (the hero's canvas effect, off-centre and bleeding off the
frame, or the whole first screen), **proof** (`marquee` or `carousel`),
**show** (`bento`, `pinned` scroll or a `track`), **moment** (one full-bleed
band with an effect and a single large line) and **accents** (`reveal`,
`count`, `letter`, `tilt`). The check keeps a page to two canvas effects,
never on one screen, refuses motion with too few items to move, and the Moment
leaves the page on phones. Every effect draws a still frame under reduced
motion, and pinned scroll becomes a plain list.

Core's `GradientFx` and `ParticleFx` are drawn by the kit. Once UI Pro effects
(`BlackHole`, `Aurora`, `Eclipse`…) live in the app and are drawn through
`renderEffect`; without them the kit draws the world's core effect in the same
place, so the page keeps its shape.

```tsx
<LandingPage
  plan={plan}
  renderEffect={({ name, props }) => name === "Aurora" && <Aurora fill {...props} />}
/>
```

```tsx
import { LandingPage } from "@once-ui-system/blocks";
import plan from "./landing.plan.json";

<LandingPage
  plan={plan}
  renderArtwork={(name) => name === "proof-sheet" && <ProofSheet />} // the hero's own artwork
  renderCustom={(section) => section.name === "trail-log" && <TrailLog />}
/>;
```

The data half (`landingStructures`, `checkLandingPlan`, `landingGuide`, the
worked plans in `landingExamplePlans`) has no React and is also at
`@once-ui-system/blocks/landing`, which the CLI reads:
`once-ui landing structures`, `once-ui landing example <structure>`,
`once-ui landing presets`, `once-ui landing plan --preset …`,
`once-ui landing check`. The motion slots need `@once-ui-system/fx`, now a
peer dependency.

Documentation: [docs.once-ui.com](https://docs.once-ui.com). Migrating from 2.x:
[MIGRATING.md](https://github.com/once-ui-system/core/blob/main/MIGRATING.md).
