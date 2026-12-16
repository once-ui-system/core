# Logo
Brand mark and/or wordmark with light/dark sources and an optional link
Mixins: LeafProps.
- size?: TShirtSizes = m
- icon, wordmark?: LogoSource
- text, href, alt?: string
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

- No designed logo yet: <Logo text="Acme" monogram /> sets the name in type beside a favicon-style mark (a bare shape, black or white with the theme). Never draw an icon or wordmark SVG yourself; a hand-made mark looks worse than the monogram. When the owner's SVGs exist, pass them as icon (it replaces the monogram) and wordmark (an image source, not text).

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
