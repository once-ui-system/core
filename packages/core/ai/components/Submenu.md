# Submenu
Item in a Dropdown or context menu that opens a nested menu on hover, click or Right arrow
- label: ReactNode
- prefix, description, suffix, children?: ReactNode
- disabled?: boolean = false
- minWidth?: number | CSSUnit = 192
- maxWidth?: number | CSSUnit
- openDelay?: number
- className?: string
- style?: React.CSSProperties

## Types

```ts
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
```
