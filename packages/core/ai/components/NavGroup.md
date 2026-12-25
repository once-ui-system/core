# NavGroup
Collapsible group of NavItems in a sidebar, indented behind a rail
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- label, children: ReactNode
- icon?: IconName
- open, indicator, renaming?: boolean
- defaultOpen, selected?: boolean = false
- onOpenChange?: (open: boolean) => void
- badge?: number | ReactNode
- display?: "accordion" | "flyout"
- openOn?: "click" | "hover"
- menu?: ReactNode
- onRename?: (name: string) => void
- renameValue?: string
- onRenamingChange?: (renaming: boolean) => void

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
