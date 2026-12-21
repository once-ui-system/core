# Nav
Sidebar navigation that sets density, variant and rail once for every NavItem, NavGroup and NavSection
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- density?: NavDensity
- variant?: NavVariant = solid
- tone?: Tone
- rail?: boolean = true
- collapsed, expandOnHover?: boolean = false
- expandedWidth?: number | SpacingToken = 256
- groups?: NavGroups
- groupsOpenOn?: "click" | "hover"

## Types

```ts
type NavDensity = "normal" | "compact" | "spacious"
type NavGroups = "accordion" | "flyout"
type NavVariant = "solid" | "subtle" | "minimal"
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
