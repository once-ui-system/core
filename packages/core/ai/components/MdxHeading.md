# MdxHeading (from `@once-ui-system/core/mdx`)
What `#`–`######` render in the MDX map: a Heading with a slug id and a copy-link anchor; takes as and margins
- size?: ProseSize
- as: MdxHeadingTag
- margin, marginLeft, marginRight, marginTop, marginBottom, marginX, marginY?: SpacingToken | number | CSSUnit | "auto"

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
// type MdxHeadingTag is one of these strings: h1 h2 h3 h4 h5 h6
type ProseSize = "s" | "m"
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
```
