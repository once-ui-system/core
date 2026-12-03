# Heading
Semantic h1–h6 with display and heading variants
Mixins: CommonProps, LeafProps, TextProps.
Avoid: Layout props: it takes margin, flex and s={{ hide }} but no padding, other breakpoint props, border, radius or background; wrap it in a Column for those. A key cap is Kbd
- wrap?: CSSProperties["textWrap"] = balance
- opacity?: Opacity

## Types

```ts
// type Opacity is one of these strings: 0 10 20 30 40 50 60 70 80 90 100
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
