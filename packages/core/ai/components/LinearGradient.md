# LinearGradient (from `@once-ui-system/core/data`)
SVG linear gradient definition for chart fills
- id, color: string
- x1, y1, x2?: string = 0
- y2?: string = 1
- stops?: GradientStop[]
- variant?: ChartVariant
- followEmphasis?: boolean

## Types

```ts
type ChartVariant = "flat" | "outline" | "gradient"
type GradientStop = { offset: string; opacity: number; variant?: ChartVariant }
```
