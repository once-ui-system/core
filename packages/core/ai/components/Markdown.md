# Markdown (from `@once-ui-system/core/mdx`)
Renders a Markdown string (an AI answer, a comment) through the MDX elements; no raw HTML, safe links, no parser to install
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- children?: string = ""
- streaming?: boolean = false
- caret?: boolean = true
- breaks?: ParseMarkdownOptions["breaks"]
- components?: Partial<MdxComponents>
- allowImage?: (src: string) => boolean = isOwnPath
- size?: ProseSize

## Types

```ts
type MdxComponents = { [key: string]?: ElementType }
type ParseMarkdownOptions = { partial?: boolean; breaks?: boolean }
type ProseSize = "s" | "m"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
