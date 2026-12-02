# Icon
Icon by IconName from spec.json iconNames — never invent names
Mixins: LeafProps.
- name: IconName
- onBackground, onSolid?: `${ColorScheme}-${ColorWeight}`
- size?: TShirtSizes = m
- decorative?: boolean = true
- tooltip?: ReactNode
- tooltipPosition?: "top" | "bottom" | "left" | "right" = top
- animate?: boolean | IconMotionTrigger
- active?: boolean
- replay?: string | number
- variant?: "line" | "solid" = line

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
// type ColorScheme is one of these strings: neutral brand accent info danger warning success
type ColorWeight = "strong" | "medium" | "weak"
type IconMotionTrigger = "in" | "hover" | "active"
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

## Gotchas

- Never cast an icon name with `as IconName`: the cast compiles a name the registry does not have, and it renders nothing. Use a name from iconNames; in data, type the field as IconName ({ icon: IconName }[]) or write the literal `as const`, so the type check still runs.
- Built-in icons move with CSS: check, checkbox, bell, plus, the chevrons, the arrows, refresh, eye, heart, trash and menu (others ignore animate). A state icon follows active: <Icon name="chevronDown" active={open} />, <Icon name="heart" active={liked} />, <Icon name="plus" active={adding} /> (turns into a cross). Never rotate an icon with style transform. Button, IconButton and ToggleButton already move their bell, trash, refresh, eye and arrow icons on hover, and ToggleButton passes selected to heart and plus. Timing follows the theme's border; reduced motion stays still.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
