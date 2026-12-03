# Tag
Status or category label with a tone; variant="announce" + href for a 'New' pill; selected/onRemove for a filter token
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Passing the same text as label and children — the children are dropped
- tone?: Tone
- variant?: "default" | "gradient" | "announce" | "solid" = default
- size?: TShirtSizes
- label?: string = ""
- prefixIcon, suffixIcon?: IconName
- dot, arrow, selected, interactive?: boolean
- href?: string
- effect?: boolean = variant === "announce"
- onClick?: MouseEventHandler<HTMLDivElement>
- onRemove?: () => void
- removeButtonProps?: Partial<IconButtonProps>
- as?: "div" | "span"
- children?: ReactNode

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconButtonProps = IconButton props
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

## Gotchas

- Pass a Tag's text once, as label or as children — with both, the children are dropped. Badge and Chip are Tag in 3.0.
- Tag is a div by default; inside a sentence (<Text as="p">, <p>) give it as="span".

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
