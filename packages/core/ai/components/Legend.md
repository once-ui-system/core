# Legend (from `@once-ui-system/core/data`)
Chart legend: series swatches and labels, as a row or column
- payload?: readonly Record<string, any>[]
- labels?: "x" | "y" | "both" | "none" = both
- colors?: string[]
- reverseY?: boolean
- direction?: "row" | "column"
- position?: "top-left" | "top-right" | "bottom-left" | "bottom-right" | "top-center" | "bottom-center" = top-left
- variant?: ChartVariant
- axisWidth?: number = 64
- hidden?: readonly boolean[]
- defaultHidden?: readonly boolean[] = []
- onHiddenChange?: (hidden: boolean[]) => void

## Types

```ts
type ChartVariant = "flat" | "outline" | "gradient"
```
