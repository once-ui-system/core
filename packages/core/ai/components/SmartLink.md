# SmartLink
Styled link with prefix/suffix icons and a selected state; routes through the framework adapter
Mixins: LeafProps.
Avoid: Raw a elements
- prefixIcon, suffixIcon?: IconName
- iconSize?: TShirtSizes = xs
- selected?: boolean
- unstyled?: boolean = false
- children: ReactNode
- href?: string

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
