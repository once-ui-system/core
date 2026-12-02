# HoloFx (from `@once-ui-system/fx`)
Holographic sheen and texture over an image or card, following the pointer
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- children: React.ReactNode
- reducedMotion?: boolean | "auto" = auto
- shine, burn?: { opacity?: number; filter?: string; blending?: CSSProperties["mixBlendMode"]; mask?: MaskOptions; }
- texture?: { opacity?: number; filter?: string; blending?: CSSProperties["mixBlendMode"]; image?: string; mask?: MaskOptions; }

## Types

```ts
type MaskOptions = { maskPosition?: string }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
