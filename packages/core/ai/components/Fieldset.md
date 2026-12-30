# Fieldset
Titled form section: a real fieldset with legend and description, laying its fields out like a Form grid
Extends Form.
- legend, description?: ReactNode
- span?: number

## Form
- density?: "stacked" | "tight" | "spacious" = tight
- columns?: FormColumns
- size?: FieldSize
- as?: "div" | "form" = div
- onSubmit?: (event: React.FormEvent<HTMLFormElement>) => unknown
- noValidate, pending?: boolean
- method?: "get" | "post" | "dialog"
- className?: string
- style?: React.CSSProperties
- children?: React.ReactNode

## Types

```ts
type Breakpoint = "s" | "xl" | "l" | "m" | "xs"
// type FieldSize is one of these strings: s xl l m xs xxs
type FormColumns = number | Partial<Record<Breakpoint, number>>
```
