# LogoLoader
Page or app splash drawn from the product's own SVG logo: traces each shape, then fills and holds
- svg, src?: string
- height?: number | string = 120
- tone?: LogoLoaderTone = neutral
- settled?: boolean = false
- order?: "reading" | "document" = reading
- onComplete?: () => void

## Types

```ts
type LogoLoaderTone = "neutral" | "brand" | "accent" | "inherit"
```
