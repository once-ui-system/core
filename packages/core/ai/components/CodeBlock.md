# CodeBlock (from `@once-ui-system/core/code`)
Syntax-highlighted code with tabs, copy button and optional live preview (needs prismjs)
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- codeHeight?: number | CSSUnit
- fillHeight?: boolean
- previewPadding?: SpacingToken = l
- codes?: CodeInstance[] = []
- preview, actions?: ReactNode
- copyButton?: boolean = true
- reloadButton, fullscreenButton, compact, lineNumbers, collapsible, hideCode?: boolean = false
- className?: string
- style?: React.CSSProperties
- background?: React.ComponentProps<typeof Flex>["background"] = surface
- onInstanceChange?: (index: number) => void
- maxLines?: number = 5

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type CSSUnit = `${number}px` | `${number}rem` | `${number}em` | `${number}ch` | `${number}%` | `${number}vh` | `${number}vw` | `${number}dvh` | `${number}dvw` | `${number}svh` | `${number}svw` | `${number}lvh` | `${number}lvw` | `${number}vmin` | `${number}vmax` | `${number}cqw` | `${number}cqh` | `calc(${string})` | `min(${string})` | `max(${string})` | `clamp(${string})` | `var(${string})`
type CodeInstance = { code: string | { content: string; error: string | null }; language: string | ["diff", string]; label: string; highlight?: string; prefixIcon?: IconName; startLineNumber?: number }
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
// type SpacingToken is one of these strings: s xl l m xs 0 1 2 4 8 12 16 20 24 32 40 48 56 64 72 80 104 128 160
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
