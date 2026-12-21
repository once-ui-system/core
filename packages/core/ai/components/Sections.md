# Sections (from `@once-ui-system/blocks`)
Renders stored sections [{ type, props }]; fields in sectionSchemas
- items?: SectionItem[] = []
- resolveHref?: SectionBaseProps["resolveHref"]
- renderCustom?: (item: SectionItem, index: number) => ReactNode

## Types

```ts
type SectionBaseProps = { layout?: string; width?: string; backdrop?: string; spacing?: string; align?: string; eyebrow?: string; title?: string; description?: string; resolveHref?: (href: string) => string }
type SectionItem = { id?: string; type: string; props?: Record<string, unknown> }
```
