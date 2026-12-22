# AccordionGroup
Stack of Accordions from an items array, with optional auto-collapse — FAQs and disclosure lists
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- items: AccordionItem[]
- variant?: "split" | "cards" | "lines" | "outline" = split
- size?: CondensedTShirtSizes = variant === "outline" ? "m" : "l"
- autoCollapse?: boolean = true
- titleVariant?: TextVariant
- className?: string
- style?: React.CSSProperties
- textVariant?: TextVariant = variant === "outline" ? undefined : "body-default-m"

## Types

```ts
type AccordionItem = { title: React.ReactNode; content: React.ReactNode; defaultOpen?: boolean }
type CondensedTShirtSizes = "s" | "l" | "m"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
