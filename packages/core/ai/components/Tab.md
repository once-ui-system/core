# Tab
One tab in a TabList, matched to its TabPanel by value
Extends ToggleButton.
Mixins: LeafProps.
- value: string
- children?: ReactNode
- disabled?: boolean = false

## ToggleButton
Mixins: LeafProps.
- label, children?: ReactNode
- selected, rounded, disabled?: boolean = false
- variant?: "ghost" | "outline" | "subtle" = ghost
- tone?: Tone = neutral
- size?: TShirtSizes
- radius?: RadiusSize
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
- horizontal?: "start" | "center" | "end" | "between" = center
- weight?: "default" | "strong" = default
- truncate?: boolean
- prefixIcon, suffixIcon?: IconName
- href?: string

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
// type RadiusSize is one of these strings: s xl l m xs none full
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
