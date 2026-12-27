# InfiniteScroll
Renders items and calls loadMore as the end scrolls into view
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- items: T[]
- renderItem: (item: T, index: number) => ReactNode
- loadMore: () => Promise<boolean>
- loading?: boolean = false
- threshold?: number = 200
- labels?: Partial<InfiniteScrollLabels>
- className?: string

## Types

```ts
type InfiniteScrollLabels = { loading: string; failed: string; retry: string }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
