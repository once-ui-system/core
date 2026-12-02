# PageTabs
Tabs that are links, one URL per tab; the clicked tab is selected while the next page renders. Tabs or segmented look
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
Avoid: Tabs for views with their own URL; Tabs switches panels in place
- aria-label: string
- tabs: readonly PageTab[]
- value?: string
- onSelect?: (tab: PageTab, event: React.MouseEvent<HTMLElement>) => void
- pending?: boolean = false
- look?: "tabs" | "segmented" = tabs
- size?: "s" | "m" | "l"

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type PageTab = { href: string; label: ReactNode; value?: string; prefixIcon?: IconName; badge?: ReactNode; disabled?: boolean }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
