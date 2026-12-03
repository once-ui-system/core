# Pagination
Page buttons in a nav landmark with previous/next, ellipses and an optional per-page select
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- page, total, count, perPage?: number
- defaultPage, siblings, boundaries?: number = 1
- onPageChange?: (page: number) => void
- defaultPerPage?: number = 10
- perPageOptions?: number[]
- onPerPageChange?: (perPage: number) => void
- showFirstLast, disabled?: boolean = false
- size?: TShirtSizes = m
- labels?: Partial<PaginationLabels>
- aria-label?: string

## Types

```ts
type PaginationLabels = { previous: string; next: string; first: string; last: string; perPage: string }
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
