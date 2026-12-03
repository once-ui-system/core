# StatTiles
A strip of StatTiles: columns across on a wide screen, at most 3 on a tablet and 2 on a phone
Extends Grid.
Mixins: CommonProps, DisplayProps, GridProps, SizeProps, SpacingProps, StyleProps.
- columns?: 1 | 2 | 3 | 4 | 5 | 6
- children: ReactNode
- gap?: SpacingToken | number | CSSUnit | "-1" = 12

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
