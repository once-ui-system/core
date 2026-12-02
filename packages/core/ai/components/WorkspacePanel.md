# WorkspacePanel
Tabs beside a chat: each thing the assistant made, as a preview that switches to its real editor; state from useWorkspace
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- workspace: WorkspaceController<T>
- children: (tab: WorkspaceTab<T>, mode: WorkspaceTabMode) => ReactNode
- tabIcon?: (tab: WorkspaceTab<T>) => IconName | undefined
- meta?: (tab: WorkspaceTab<T>) => ReactNode
- tools?: (tab: WorkspaceTab<T>, mode: WorkspaceTabMode) => ReactNode
- editorHref?: (tab: WorkspaceTab<T>) => string | undefined
- expandToggle?: boolean | "phone" = phone
- expandOnEdit?: boolean = true
- labels?: Partial<WorkspacePanelLabels>
- empty?: ReactNode

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type WorkspaceAction = { type: "open"; tabs: WorkspaceTabInput<T>[]; focus?: boolean | undefined; expand?: boolean | undefined; } | { type: "activate"; key: string; } | { type: "close"; key: string; } | { type: "expand"; expanded: boolean; } | { type: "mode"; key: string; mode: WorkspaceTabMode; } | { type: "reset"; }
type WorkspaceController = { state: WorkspaceState<unknown>; active: WorkspaceTab<unknown> | null; open: ( tabs: WorkspaceTabInput<unknown> | WorkspaceTabInput<unknown>[], options?: { focus?: boolean; expand?: boolean }, ) => void; activate: (key: string) => void; close: (key: string) => void; setMode: (key: string, mode: WorkspaceTabMode) => void; modeOf: (key: string) => WorkspaceTabMode; setExpanded: (expanded: boolean) => void; reset: () => void; dispatch: (action: WorkspaceAction<unknown>) => void }
type WorkspacePanelLabels = { tabs: string; close: (title: string) => string; mode: string; preview: string; edit: string; expand: string; collapse: string; openEditor: string }
type WorkspaceState = { tabs: WorkspaceTab<unknown>[]; activeKey: string | null; expanded: boolean; editing: Record<string, true> }
type WorkspaceTab = { key: string; title: string; data: unknown; editable?: boolean; version: number }
type WorkspaceTabInput = Omit<WorkspaceTab<unknown>, "version">
type WorkspaceTabMode = "edit" | "preview"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
