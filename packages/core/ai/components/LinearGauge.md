# LinearGauge (from `@once-ui-system/core/data`)
Horizontal tick gauge for a value against a range — progress, health, capacity
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- width?: number = 400
- height?: number = 80
- line?: { count?: number; width?: number; length?: number; }
- value?: number = 50
- labels?: "none" | "percentage" | string[] = none
- tone?: "success" | "neutral" | "warning" | "danger"
- hueRange?: [number, number]
- color?: ColorValue = contrast

## Types

```ts
type ColorValue = string & {} | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-${"strong" | "medium" | "weak"}` | `${"neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"}-alpha-${"strong" | "medium" | "weak"}`
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
