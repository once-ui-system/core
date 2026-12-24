# StreamingMarkdown (from `@once-ui-system/core/mdx`)
Markdown still being written (useTextStream's text): half-written fences, tables, links never flash broken; end caret
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- streaming?: boolean = true
- children?: string
- size?: ProseSize
- caret?: boolean
- breaks?: ParseMarkdownOptions["breaks"]
- components?: Partial<MdxComponents>
- allowImage?: (src: string) => boolean

## Types

```ts
type MdxComponents = { [key: string]?: ElementType }
type ParseMarkdownOptions = { partial?: boolean; breaks?: boolean }
type ProseSize = "s" | "m"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
