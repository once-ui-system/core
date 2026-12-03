# LetterFx (from `@once-ui-system/fx`)
Scrambles text through random characters before settling on it
- children: ReactNode
- trigger?: "hover" | "instant" | "custom" = hover
- speed?: Speed = medium
- charset?: string | string[] = defaultCharset
- onTrigger?: (triggerFn: () => void) => void
- className?: string
- style?: React.CSSProperties

## Types

```ts
type Speed = number | "medium" | "slow" | "fast"
```
