# DataThemeProvider
App-wide chart defaults (variant, mode, height, axis, ticks); read with useDataTheme
- children: ReactNode
- variant?: ChartVariant
- mode?: ChartMode
- height?: number | CSSUnit
- axis?: { stroke: string; }
- tick?: { fill: string; fontSize: number; line: boolean; }

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type ChartMode = "categorical" | "divergent" | "sequential"
type ChartVariant = "flat" | "outline" | "gradient"
```
