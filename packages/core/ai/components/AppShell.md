# AppShell (from `@once-ui-system/blocks`)
Whole app shell (rail, nav, foot, tab bar, ⌘K, settings) drawn from app.json
- manifest: AppManifest
- pathname: string
- adapters?: AppShellAdapters
- slots?: Record<string, ReactNode>
- saved?: SidebarCookieState
- savedNav?: AppNavLayout
- pageHeader?: AppPageHeaderLook
- labels?: Partial<AppShellLabels>
- stateArt?: StateArt | false
- children: ReactNode

## Types

```ts
type AppAppearancePreferences = { load?: () => Promise<Partial<Record<string, string>>>; save: (key: string, value: string) => void | Promise<void> }
type AppAppearanceSetting = { default: string; userAdjustable?: boolean; options?: T[] }
type AppAppearanceSpec = { theme?: AppAppearanceSetting<AppTheme>; density?: AppAppearanceSetting<AppDensity>; scaling?: AppAppearanceSetting<AppScaling>; border?: AppAppearanceSetting<AppBorder>; mobileSize?: AppAppearanceSetting<AppMobileSize>; tint?: AppAppearanceSetting<AppTint>; emphasis?: AppAppearanceSetting<AppEmphasis>; accent?: AppAppearanceSetting<string>; persist?: "local" | "account" }
type AppBorder = "rounded" | "conservative" | "playful"
type AppCapability = string | string[]
type AppDensity = "normal" | "compact" | "spacious"
type AppEmphasis = "solid" | "soft"
type AppEntrySpec = { signedIn?: "app" | "landing"; landing?: string; start?: string; splash?: AppSplashKind | false; minSplash?: number }
// type AppFootItem is one of these strings: search help settings feedback changelog docs notifications account
// type AppHue is one of these strings: blue indigo violet magenta pink red orange yellow moss green emerald aqua cyan
type AppIdentity = { name: string; logo?: string; wordmark?: string | { light: string; dark: string }; home: string }
type AppLabel = { [key: number]?: string }
type AppManifest = { $schema?: string; version: typeof appManifestVersion; app: AppIdentity; appearance?: AppAppearanceSpec; roles?: string[]; workspaces?: { /** The segment the switcher swaps (`"/{workspace}"`); left out, a cookie picks it. */ route?: string; /** Where people make a new one; left out or false, no New row. */ create?: string | false; }; auth?: AuthSpec & { /** Where a signed-out visitor goes. */ signIn: string; /** Routes that need a session (`/{workspace}/**`). */ protect: string[]; /** Where pending onboarding goes. */ onboarding?: string; }; entry?: AppEntrySpec; nav: { /** `icons`: a rail that opens on hover (Aveiro 2.0); `full`: open rows. */ rail: "icons" | "full"; sections: AppNavSection[]; /** People may arrange the rows and phone tabs; pass `savedNav`. */ customize?: boolean; /** The rail's foot, in this order. */ foot?: AppFootItem[]; }; header?: boolean; phone?: { tabBar: string[]; /** More: `true` a page of the rest, unset the rail, `false` none. */ more?: boolean; /** * How More opens: `launcher` (default), a page of big tiles, two a * row, and a search field, or `sheet`, a bottom sheet of small ones. */ moreLook?: "sheet" | "launcher"; /** `floating` (default, a pill) or `docked`. */ style?: "floating" | "docked"; /** Scrolling down: `shrink` (default), `hide` or `none`. */ onScroll?: "shrink" | "hide" | "none"; /** Pull down to reload: `onRefresh`, else the page. */ pullToRefresh?: boolean; /** What More repeats; default: not in topBar. */ moreFoot?: AppMoreFootItem[]; /** * What the shell puts at the end of the phone's top bar, after the app's * `main.header`: Help, the bell (`notifications` adapter), the avatar with * the account menu, in that order. All three by default, `["help"]` with * an own `main.header`, which leaves out what is here. */ topBar?: AppTopBarItem[]; }; commands?: { /** `"mod+k"` by default. */ shortcut?: string; /** `nav`, `workspaces`, `settings` or a source in the app's `commands`. */ sources: string[]; }; settings?: { account?: string[]; workspace?: string[]; }; billing?: { /** The plans page (account menu, trial banner). */ plans: string; /** A banner while on a trial or past due. */ banner?: "trial" | false; }; notifications?: { bell: boolean }; feedback?: { provider: "chirio"; board: string }; docs?: string; slots?: Partial<Record<AppSlotName, string>> }
type AppMobileSize = "16" | "15" | "17" | "18"
// type AppMoreFootItem is one of these strings: search help settings feedback changelog docs notifications account workspace rail
type AppNavChild = { label: AppLabel; id: string; role?: string; href: string; badge?: string; hue?: AppHue; match?: string[]; feature?: string; can?: AppCapability }
type AppNavItem = { id: string; label: AppLabel; icon: string; hue?: AppHue; href: string; match?: string[]; feature?: string; can?: AppCapability; role?: string; badge?: string; items?: AppNavChild[]; tabs?: AppNavChild[]; info?: AppLabel; more?: boolean }
type AppNavLayout = { order?: string[]; hidden?: string[]; shown?: string[]; tabs?: string[] }
type AppNavSection = { id: string; label?: AppLabel; items: AppNavItem[] }
type AppPageHeaderLook = { maxWidth?: "s" | "m" | "l" | "xl" | "none"; titleVariant?: TextVariant; titleClassName?: string; compactActions?: boolean }
type AppScaling = "90" | "95" | "100" | "105" | "110"
type AppShellAdapters = { user?: { name: string; email?: string; avatar?: string }; workspaces?: { items: WorkspaceSwitcherItem[]; current: string; /** Usually a navigation to the same page in the other workspace. */ onChange: (value: string) => void; /** Opens "New workspace"; left out, the manifest's `workspaces.create` link. */ onCreate?: () => void; }; can?: (capability: string) => boolean; feature?: (key: string) => boolean; featureIsNew?: (key: string) => boolean; role?: string; translate?: (key: string) => string; badges?: Record<string, number | undefined>; notifications?: { unread: number; panel?: ReactNode; href?: string }; onFeedback?: (view: "feedback" | "changelog") => void; feedbackUnread?: boolean; onSignOut?: () => void; commands?: Record<string, KbarItem[]>; settingsSections?: Record<string, Omit<SettingsDialogSection, "value">>; preferences?: AppAppearancePreferences; accent?: { current: string; onChange: (name: string) => void }; onRefresh?: () => unknown }
type AppShellLabels = { nav: string; help: string; feedback: string; changelog: string; docs: string; search: string; notifications: string; noNotifications: string; settings: string; account: string; security: string; workspaceSettings: string; plans: string; signOut: string; more: string; newWorkspace: string; appearance: string; theme: string; density: string; scaling: string; mobileSize: string; border: string; tint: string; emphasis: string; accent: string; pages: string; workspaces: string; newTag: string; customize: string; sidebar: string; phoneTabs: string; tabBar: string; swapTab: string; addTab: string; alwaysShown: string; resetNav: string; done: string; close: string; about: string; moveToMore: string; keepInSidebar: string; openInNewTab: string; values: Record<string, string> }
type AppSlotName = "rail.header" | "rail.aboveFoot" | "workspace.footer" | "account.menu" | "main.banner" | "main.header" | "phone.moreHeader" | "dock"
type AppSplashKind = "mascot" | "logo" | "spinner"
type AppTheme = "dark" | "light" | "system"
type AppTint = "neutral" | "brand" | "accent"
type AppTopBarItem = "help" | "notifications" | "account"
type AuthConsent = "checkbox" | "notice"
type AuthFieldStyle = "separate" | "fused"
type AuthLayout = "centered" | "split" | "fullBleed"
type AuthMethod = "password" | "magicLink" | "emailCode"
type AuthPlan = { name: string; price?: string; next?: string }
type AuthSignUpSpec = { consent?: AuthConsent; fields?: "name"[] }
type AuthSpec = { signIn?: string; after?: string; methods?: AuthMethod[]; providers?: string[]; signUp?: false | AuthSignUpSpec; access?: { href: string; label?: string }; plans?: Record<string, AuthPlan>; legal?: { terms?: string; privacy?: string }; layout?: AuthLayout; fields?: AuthFieldStyle; twoFactor?: boolean; password?: { minLength?: number } }
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type KbarItem = { id: string; name: string; section: string; shortcut?: string[]; keywords?: string; href?: string; perform?: () => void; icon?: IconName; description?: ReactNode; placeholder?: string; preview?: ReactNode }
type SettingsDialogSection = { group?: string; keywords?: string[]; badge?: number | ReactNode; value: string; label: ReactNode; icon?: IconName; content: ReactNode }
type SidebarCookieState = { width?: number; collapsed?: boolean }
type StateArt = (kind: StateKind, size: StateArtSize) => ReactNode
type StateArtSize = "s" | "l" | "m"
type StateKind = "error" | "empty" | "notFound" | "offline" | "denied"
type TextVariant = `${"body" | "code" | "label" | "display" | "heading"}-${"strong" | "default" | "normal" | "medium"}-${"xl" | "xs" | "s" | "l" | "m"}`
type WorkspaceSwitcherItem = { value: string; label: string; description?: ReactNode; src?: string; prefix?: ReactNode; group?: string; keywords?: string[]; disabled?: boolean }
```
