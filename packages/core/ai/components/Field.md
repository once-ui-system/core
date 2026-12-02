# Field
Label, hint and error around one control, with the id and aria attributes wired for you
- label, hint, error?: ReactNode
- required?: boolean = false
- controlId, className?: string
- span?: number
- children: ReactNode | ((control: FieldControlProps) => ReactNode)
- style?: React.CSSProperties

## Types

```ts
type FieldControlProps = { id: string; "aria-describedby"?: string; "aria-invalid"?: true; "aria-required"?: true }
```
