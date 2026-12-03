# ColorButton
Compact colour trigger: a button with a swatch and the hex that opens the native picker, committing when it closes
- value, defaultValue, id, aria-describedby, className?: string
- label: string
- onValueChange, onValueCommit?: (value: string) => void
- size?: TShirtSizes = s
- variant?: "primary" | "secondary" | "tertiary" = secondary
- disabled?: boolean
- showValue?: boolean = true
- style?: React.CSSProperties

## Types

```ts
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```
