# Logo
Brand mark and/or wordmark with light/dark sources and an optional link
Mixins: LeafProps.
- size?: TShirtSizes = m
- icon, wordmark?: LogoSource
- text, href?: string
- monogram?: boolean | string
- symbol?: IconName
- tone?: Tone
- showIn?: "dark" | "light"
- brand?: { copy?: boolean; url?: string }

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type LogoSource = string | { light: string; dark: string; }
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
// type Tone is one of these strings: neutral brand accent info danger warning success
```

## Gotchas

- No designed logo yet: <Logo text="Pawly" symbol="paw" tone="brand" />, an app-icon tile in the brand colour with a symbol that fits the product; reuse it as the favicon and on empty states and the 404. A bare monogram reads as a placeholder. Never draw a mark SVG yourself. The owner's SVGs go in icon and wordmark (an image source, not text).

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
