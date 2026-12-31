# AppAppearance (from `@once-ui-system/blocks`)
Settings' Appearance section from app.json's adjustable settings
- appearance?: AppAppearanceSpec
- onChange?: (key: string, value: string) => void
- accent?: string
- onAccentChange?: (name: string) => void
- labels?: Partial<AppShellLabels>

## Types

```ts
type AppAppearanceSetting = { default: string; userAdjustable?: boolean; options?: T[] }
type AppAppearanceSpec = { theme?: AppAppearanceSetting<AppTheme>; density?: AppAppearanceSetting<AppDensity>; scaling?: AppAppearanceSetting<AppScaling>; border?: AppAppearanceSetting<AppBorder>; mobileSize?: AppAppearanceSetting<AppMobileSize>; tint?: AppAppearanceSetting<AppTint>; emphasis?: AppAppearanceSetting<AppEmphasis>; accent?: AppAppearanceSetting<string>; persist?: "local" | "account" }
type AppBorder = "rounded" | "conservative" | "playful"
type AppDensity = "normal" | "compact" | "spacious"
type AppEmphasis = "solid" | "soft"
type AppMobileSize = "16" | "15" | "17" | "18"
type AppScaling = "90" | "95" | "100" | "105" | "110"
type AppShellLabels = { nav: string; help: string; feedback: string; changelog: string; docs: string; search: string; notifications: string; noNotifications: string; settings: string; account: string; security: string; workspaceSettings: string; plans: string; signOut: string; more: string; newWorkspace: string; appearance: string; theme: string; density: string; scaling: string; mobileSize: string; border: string; tint: string; emphasis: string; accent: string; pages: string; workspaces: string; newTag: string; customize: string; sidebar: string; phoneTabs: string; tabBar: string; swapTab: string; addTab: string; alwaysShown: string; resetNav: string; done: string; close: string; about: string; moveToMore: string; keepInSidebar: string; openInNewTab: string; values: Record<string, string> }
type AppTheme = "dark" | "light" | "system"
type AppTint = "neutral" | "brand" | "accent"
```
