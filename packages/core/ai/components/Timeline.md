# Timeline
Steps or events in order down the page — changelogs, histories, processes
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: A media editor's timeline — use Scrubber
- items: TimelineItem[]
- alignment?: "left" | "right" = left
- size?: TShirtSizes = m

## Types

```ts
type TShirtSizes = "s" | "xl" | "l" | "m" | "xs"
type TimelineItem = { label?: React.ReactNode; description?: React.ReactNode; tone?: Tone; marker?: React.ReactNode; children?: React.ReactNode }
// type Tone is one of these strings: neutral brand accent info danger warning success
```

## Gotchas

- Timeline lays a sequence of steps down the page. For a video or audio editor's timeline — a playhead over stacked tracks of movable, trimmable blocks — use Scrubber. Do not build one out of Flex and absolute positioning.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
