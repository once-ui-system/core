# RadialGradient (from `@once-ui-system/core/data`)
SVG radial gradient definition for chart fills
- id, color: string
- cx, cy, r, fx, fy?: string = 50%
- stops?: GradientStop[]
- variant?: ChartVariant

## Types

```ts
type ChartVariant = "flat" | "outline" | "gradient"
type GradientStop = { offset: string; opacity: number; variant?: ChartVariant }
```
