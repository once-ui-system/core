# List screen (@once-ui-system/native)

A title, a search field and a filter over a FlatList of records with status tags, pull to refresh, a details sheet and an empty state

This file is complete for this task: the rules (all of `rules.md`), the props of every component below, their mixins and types, the hooks and every gotcha for this task, the quality bar and a gold example. Write the screen from it; reading the rules, catalog, gotchas or examples again only adds cost. Open `components/<Name>.json` only for a component not listed here, and then every one you need in a single step.

## Rules

`@once-ui-system/native` has the same component names, props and design tokens as `@once-ui-system/core` 3.0, so a phone screen reads like the web page it mirrors. These rules cover what is different on a phone. Each shows the correct form first.

## App setup

1. The root of the app holds the providers, once: `SafeAreaProvider` (from `react-native-safe-area-context`, included in Expo), then `ThemeProvider` with the screen's insets, then `ToastProvider`. In Expo Router this is `app/_layout.tsx`.

```tsx
import { Stack } from "expo-router";
import { SafeAreaProvider, useSafeAreaInsets } from "react-native-safe-area-context";
import { ThemeProvider, ToastProvider } from "@once-ui-system/native";

function Themed({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider insets={useSafeAreaInsets()} brand="orange" neutral="sand" solid="color">
      <ToastProvider>{children}</ToastProvider>
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <Themed>
        <Stack screenOptions={{ headerShown: false }} />
      </Themed>
    </SafeAreaProvider>
  );
}
```

2. `ThemeProvider` takes the web app's style options under the same names and defaults (`theme`, `brand`, `accent`, `neutral`, `solid`, `solidStyle`, `border`, `surface`, `scaling`, `density`). When the app also has a web build, copy them from its `once-ui.config` so both look the same. `theme="system"` (the default) follows the device.
3. Fonts the app loads (with `expo-font`) go to `ThemeProvider fonts={{ heading, body, label, code }}` by family name. Without them the platform font is used.
4. Keep the content and data a screen shows (copy, lists, prices) in a plain module both the web and the phone app import. Only the screens differ.

## Screens

5. A screen is a `Column fill background="page"` with `safeArea` on the edges the screen touches: `safeArea={["top"]}` under no header, and the bottom edge on a view that sits on the home indicator, such as a bottom action row (a `TabBar` does this itself).
6. Content taller than the phone scrolls in `Scroller direction="column"`: its `padding` and `gap` lay out the content, and `onRefresh` is pull to refresh. A list fetched a page at a time is `InfiniteScroll`, another long list React Native's `FlatList`, both with a `renderItem` returning Once UI rows.

```tsx
<Column fill background="page" safeArea={["top"]}>
  <Scroller direction="column" flex={1} paddingX="20" paddingY="24" gap="24">
    …
  </Scroller>
</Column>
```

7. A screen with a form is a `Scroller direction="column" keyboard`, which keeps the field being typed in above the keyboard. The fields sit in a `Form` with a `SubmitButton`. A `Dialog` lifts itself above the keyboard, so its fields need no wrapper. A list inside one takes `scrollable={false}` on the `Dialog`. A conversation is a `ChatScreen` with a `ChatComposer` as its `composer`, which rises with the keyboard; an assistant's reply is a `ChatMessage variant="answer"` around `Markdown`.
8. Navigation is the app's router (Expo Router or React Navigation). `href` on `Button`, `Card` and `Tag` opens a URL outside the app; a route inside it is `router.push("/orders")` in `onPress`.

## Layout

9. `Row` and `Column` as on the web, with the same shorthands: `fill`, `fillWidth`, `center`, `horizontal`/`vertical` (`start`, `center`, `end`, `between`). `Flex` is a row by default, as on the web; use it only for a direction that changes at a breakpoint.
10. `gap`, `padding` and `margin` take spacing tokens: "0", "1", "2", "4", "8", "12", "16", "20", "24", "32", "40", "48", "56", "64", "72", "80", "104", "128", "160", or `xs`–`xl`. A screen's side padding is "20" (or "16"); gaps inside a section "8"–"16", between sections "24"–"32".
11. A number on a size or offset prop is in points (`maxWidth={320}`, `height={48}`); tokens (`width="40"`) and `"50%"` work too. CSS lengths (`vh`, `calc()`) do not exist here.
12. Breakpoint props (`xl`, `l`, `m`, `s`, `xs`) work on `Flex`, `Row`, `Column` and `Card` as on the web, by window width: use them for tablets (`m={{ direction: "column" }}`), not to tell phones apart.
13. Single-side borders work as on the web: `borderTop="neutral-alpha-weak"` on a tab bar, `borderBottom` on a header, `borderX`/`borderY` for two sides. A divider between rows of a list is `<Line />`. `position` is `relative`, `absolute` or `static`; there is no `fixed` or `sticky`, so a bar that stays put sits outside the `Scroller`.
14. `radius` does not clip children: add `overflow="hidden"` when an image or a filled child must follow the corners.

## Surfaces and color

15. A static panel is `<Column background="surface" border radius="l" padding="16">` (`border` alone is `neutral-alpha-weak`, as on the web). `Card` is for something pressable (`onPress`); `selected` marks the picked one.
16. Colors are semantic tokens (`{scheme}-{weight}`, `-alpha-` for tints): `background="brand-alpha-weak"`, `onBackground="neutral-weak"`. Never hex or rgb. A React Native primitive you style yourself reads them with `useTheme()`: `theme.color("brand-solid-strong")`, `theme.space("16")`, `theme.radius("l")`.

## Text

17. Every string sits in `Text` or `Heading`. `textVariant` picks the preset (`body-default-m`, `label-strong-s`, `heading-strong-l`, `display-strong-xs`); `onBackground` the color: `neutral-strong` (default), `neutral-medium` for secondary lines, `neutral-weak` for hints.
18. A screen title is `Heading textVariant="heading-strong-xl"`, a section title `heading-strong-m`, a big number `display-strong-s`. Phones need fewer sizes than the web: two or three per screen.

## Components

19. Use the component, never a hand-built copy: `Button`, `IconButton`, `ToggleButton`, `Tag`, `Avatar`, `Switch`, `Checkbox`, `Input`, `Select`, `SegmentedControl`, `ProgressBar`, `Dialog`, `Feedback`, `Skeleton`, `Setting`, `StatTile`, `EmptyState`, `TabBar`, `SmartLink`, `AccordionGroup`, `NotificationBell`. Their props are core 3.0's: state is `X` / `defaultX` / `onXChange` (`checked` + `onCheckedChange`, `value` + `onValueChange`, `open` + `onOpenChange`), color is `tone`, look is `variant`, names are `aria-label`.
20. Press handlers are `onPress` (React Native's); `onClick` works too, so web code moves over unchanged. Pressed states replace hover, and small controls take taps from 44pt around them on their own: never pad a control to make it tappable.
21. `Dialog` opens as a bottom sheet (`variant="center"` for a card in the middle), and `Select` opens its options in one. A confirm step is a `Dialog` with two `Button`s in `footer`. Sub-screens with routes of their own are `PageTabs` with `onSelect={(tab) => router.replace(tab.href)}`; `Tabs` switches panels in place.
22. Icons come from the Icons list in this file, by name: `<Icon name="star" />`, `prefixIcon="plus"`. Brand marks and other icons are added with `IconProvider`; never guess a name or cast one with `as IconName`.
23. Only the components listed in `catalog.json` exist here. Core's web-only parts, such as its effects, have no import.
24. A loading screen shows `Skeleton`s in the shape of what is coming, not a lone `Spinner`. An empty list shows an `EmptyState` with the action that fills it. A trend in a tile is a `Sparkline` in `StatTile`'s `chart`; a ranking is a `BreakdownList`; one value from 0 to 100 is a `RadialGauge` or a `LinearGauge`. Give a chart series a `label` when its key is not a word people read.
25. An app in another language puts `LabelsProvider labels={hu}` inside `ThemeProvider`, with the pack from `@once-ui-system/native/locales/hu` (also `de`, `fr`, `es`, `ar`): it translates every word components write themselves. Never pass the same translated `labels` to each component by hand.

## Before writing

26. Read the bundle for the screen, then write. Validate with the app's TypeScript check: a prop that is not in this file is a type error, not a style to try.

## Components

### Column
Vertical flex layout — default direction column
Mixins: FlexProps, SpacingProps.
Also takes React Native's ViewProps.

### Row
Horizontal flex layout
Mixins: FlexProps, SpacingProps.
Also takes React Native's ViewProps.

### Heading
A heading, heading-strong-l by default and announced as a header
Mixins: SpacingProps, TextProps.
Also takes React Native's TextProps.
- textVariant?: TextVariant = "heading-strong-l" — The typography preset, `${family}-${weight}-${size}` (`"body-default-m"`, `"heading-strong-l"`), as in core 3.0 (2.x and the first native preview called it `variant`).

### Text
Body, label and display text with variant, weight and colour tokens
Mixins: SpacingProps.
Also takes React Native's TextProps.
- textVariant?: TextVariant = "body-default-m" — The typography preset, `${family}-${weight}-${size}` (`"body-default-m"`, `"heading-strong-l"`), as in core 3.0 (2.x and the first native preview called it `variant`).
- family?: TextType — Swaps the preset's family and keeps its size and weight, as in core.
- weight?: TextWeight — Swaps the preset's weight and keeps the rest, as in core.
- onBackground?, onSolid?: `${ColorScheme}-${ColorWeight}`
- letterSpacing?: LetterSpacing | `${number}em` | Length — Space between the letters: a step (`"tight"`, `"wide"`) or a length, best in `em` (`"0.08em"`).
- uppercase?: boolean — Set in capitals; the text itself stays as written.
- maxWidth?: number | SpacingToken | Length | `${number}ch` — The longest a line gets: a token, points or a length.
- align?: "left" | "center" | "right" | "justify"
- truncate?: boolean — One line, ending in an ellipsis.
- style?: TextStyle | TextStyle[]

### Input
A bordered field with a floating label, error and description lines.
Also takes React Native's TextInputProps.
- label?: string — Floats above the value once the field is focused or filled.
- size?: TShirtSizes
- error?: boolean = false
- errorMessage?, description?, prefix?, suffix?: ReactNode
- variant?: "default" | "ghost" = "default"
- loading?: boolean = false
- disabled?: boolean
- corners?: "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left" — Squares off the field's corners, as core's `corners`: `"top"` keeps the top two round, `"none"` squares all four.
- span?: number — How many columns to take inside a `Form`; `Form` reads it.
- characterCount?: boolean — Shows how many characters are left; needs `maxLength`.
- onValueChange?: (value: string) => void — Receives the field's text on every change, as core 3.0's `onValueChange` (React Native's own `onChangeText` still works).
- type?: InputType = "text" — Core's input `type`, mapped to the keyboard: `"password"` hides the text (with a show/hide button, see `reveal`), `"email"`, `"tel"`, `"url"`, `"number"` and `"search"` pick the matching keyboard.
- reveal?: boolean = true — With `type="password"`, an eye button after the field shows and hides the text (2.x's PasswordInput).
- style?: ViewStyle
- inputStyle?: TextStyle

### SegmentedControl
A row of toggle buttons where one is selected.
- buttons: SegmentedControlButton[]
- value?: string — The selected button's `value`, controlled.
- defaultValue?: string — The button selected first when uncontrolled.
- onValueChange?: (value: string) => void — Called with the picked button's `value` on every pick, as core 3.0's (2.x's `onChange`).
- disabled?: boolean = false — Disables every button.
- fillWidth?: boolean = true
- compact?: boolean = false — Outlined buttons without the frame around them, as in core.
- style?: ViewStyle
- testID?: string — Finds the row in end-to-end tests; each button gets `${testID}-${value}`.

### Avatar
An image, or initials on a neutral circle.
- size?: TShirtSizes | number | Length = "m" — A t-shirt size, a number of points (px, as in core 3.0: `40`), or a `"40px"` / `"2.5rem"` string.
- value?: string — Initials shown when there is no image.
- src?: string
- loading?: boolean
- empty?: boolean — Shows the icon (`person` by default) instead of an image or initials.
- icon?: IconName — The icon of an empty avatar, as in core.
- statusIndicator?: { scheme: Schemes | "gray"; tone?: undefined } | { tone: Tone; scheme?: undefined } — A dot in the corner, as core 3.0: `scheme` takes any hue StatusIndicator takes, `tone` a colour that follows the theme (`"success"`).
- ring?: boolean | ColorScheme — A coloured ring around the avatar, with a gap of page background between, as for a story or a live state.
- testID?: string — For tests and tools such as Maestro, on the avatar's outer view.
- style?: ViewStyle

### Tag
A label, an announcement pill, or a toggle with an optional remove button.
- tone?: Tone — The palette.
- variant?: "default" | "gradient" | "announce" = "default" — How the tag looks: `default`, `gradient` (2.x's `scheme="gradient"`; a flat brand tint here, React Native draws no gradients) or `announce`, the pill 2.x called Badge.
- size?: TShirtSizes
- label?: string
- prefixIcon?: IconSlot — Icon names as in core, or any elements.
- suffixIcon?: IconSlot
- href?: string — Makes the tag a link, opened with `Linking`.
- arrow?: boolean — A chevron after the label, for a tag that leads somewhere.
- effect?: boolean — Core's shine on `announce`.
- selected?: boolean — Makes the tag a toggle, pressed when true.
- onClick?: () => void — Called on a press; with `selected`, the tag is a toggle.
- onPress?: () => void — React Native's name for `onClick`; `onPress` wins.
- onRemove?: () => void — Adds a remove button.
- removeButtonProps?: Partial<IconButtonProps> — Props for the remove button, such as its `aria-label`.
- textVariant?: TextVariant
- children?: ReactNode
- style?: ViewStyle
- testID?: string — Finds the tag in end-to-end tests.

### Card
Pressable surface (onPress), with every Flex prop; a static panel is a Column with background, border and radius instead
Mixins: FlexProps, SpacingProps.
Also takes React Native's ViewProps.
- children?: ReactNode
- onPress?: () => void — Makes the card pressable.
- onClick?: () => void — The action to perform when this `View` is clicked on by a non-touch click, eg.
- href?: string — Makes the whole card a link, opened with `Linking`, as core's `href`.
- selected?: boolean — Brand border and tint, for a picked item in a list or gallery.

### Line
A 1px divider in `neutral-alpha-medium`.
- vert?: boolean — Vertical, filling the parent's height.
- background?: Colors = "neutral-alpha-medium"
- style?: ViewStyle
- testID?: string — Finds the line in end-to-end tests.

### Icon
One of the built-in icons, or one registered with `IconProvider`.
- name: IconName
- size?: TShirtSizes = "m"
- onBackground?, onSolid?: `${ColorScheme}-${ColorWeight}`
- color?: string — A colour, for an icon inside another component's label.
- decorative?: boolean = true — Hidden from screen readers unless `false`, as in core.
- aria-label?: string — The name of a non-decorative icon; its `name` by default, as in core.
- style?: ViewStyle
- testID?: string — Finds the icon in end-to-end tests.

### Button
Action button with variants, sizes, prefix/suffix icons and a loading state; onPress runs it
Also takes React Native's PressableProps.
- variant?: ButtonVariant = "primary" — How the button looks.
- tone?: Tone — Which palette the button draws in: the solid fill of a `primary` button, the label and icons of the others.
- size?: TShirtSizes
- corners?: ButtonCorners — Rounds only these corners; `"none"` squares them all.
- label?: string
- children?: ReactNode
- weight?: "default" | "strong" = "strong"
- rounded?: boolean
- prefixIcon?: IconSlot — An icon name as in core (`"arrowRight"`), or any element.
- suffixIcon?: IconSlot
- loading?: boolean = false
- disabled?: boolean = false — Whether the press behavior is disabled.
- fillWidth?: boolean = false
- horizontal?: "start" | "center" | "end" | "between" = "center"
- onClick?: () => void — Core's name for `onPress`, so the same JSX works on both; `onPress` wins.
- href?: string — Opens this URL with `Linking`, as core's `href` makes the button a link.
- wrap?: boolean = false — Lets a long label wrap onto more lines instead of being cut off with an ellipsis; the button grows taller to fit.
- style?: ViewStyle

### Dialog
Core's `Dialog`, shown as a bottom sheet by default: the shape phones use for a modal task (`variant="center"` for a card in the middle).
- open: boolean
- onClose: () => void
- title?, description?, children?, footer?: ReactNode
- showClose?: boolean = true — Shows the close button.
- variant?: "center" | "sheet" = "sheet" — The dialog's shape.
- backdrop?: ReactNode — Drawn inside the overlay, behind the panel: an image or a tint.
- minHeight?: number — The panel's minimum height, in points (px, as in core).
- onHeightChange?: (height: number) => void — Called with the panel's height whenever it changes.
- closeOnClickaway?: boolean = true — A tap on the backdrop closes the dialog.
- scrollable?: boolean = true — The content scrolls when it is taller than the dialog.
- flush?: boolean = false — Edge to edge, without the sheet's padding, as core's `flush`.
- style?: ViewStyle
- testID?: string — Finds the sheet in end-to-end tests while it is open.

### EmptyState
What a screen, panel or list shows before it has anything in it: a visual, a title, a line on what to do, and the action.
Mixins: FlexProps, SpacingProps.
Also takes React Native's ViewProps.
- visual?: ReactNode — What sits above the title: a `Mascot`, an illustration.
- icon?: IconName — A plain icon above the title, when there is no `visual`.
- title: ReactNode — What is empty, said plainly: "No bookings yet".
- description?: ReactNode — One sentence on what fills it, or what to do next.
- action?: ReactNode — The one next step, usually the screen's primary button.
- secondaryAction?: ReactNode — A second, quieter step.
- size?: EmptyStateSize = "m" — `s` inside a list, `m` (default) in a card or panel, `l` for a whole screen.

### InfiniteScroll
It asks for the next page before the end is reached and draws only the rows near the screen, so a long feed stays light.
Mixins: FlexProps, SpacingProps.
Also takes React Native's FlatListProps and ViewProps.
- items: readonly T[] — What has been loaded so far.
- renderItem: (item: T, index: number) => ReactNode — How to render one.
- loadMore: () => Promise<boolean> — Fetch the next page.
- loading?: boolean — Whether a fetch you started yourself is in flight; nothing loads meanwhile.
- threshold?: number — How far from the end, in points, to start loading.
- onRefresh?: () => unknown — Pull to refresh, as `Scroller`'s.
- refreshing?: boolean
- labels?: Partial<InfiniteScrollLabels>

### IconButton
A square button holding one icon.
Also takes React Native's PressableProps.
- icon?: IconName = "refresh"
- size?: TShirtSizes
- variant?: ButtonVariant = "primary" — How the button looks.
- tone?: Tone — Which palette the button draws in: the solid fill of a `primary` button, the icon of the others.
- corners?: ButtonCorners — Rounds only these corners; `"none"` squares them all.
- rounded?: boolean = false
- loading?: boolean = false
- disabled?: boolean = false — Whether the press behavior is disabled.
- aria-label?: string — The button's accessible name, as core's `aria-label`; mapped to `accessibilityLabel`.
- tooltip?: ReactNode — Core also reads a plain-text `tooltip`; there is no hover here, so it only names the button.
- tooltipPosition?: "top" | "bottom" | "left" | "right" — Accepted for core's JSX; there is no tooltip to place on a touch screen.
- onClick?: () => void — Core's name for `onPress`, so the same JSX works on both; `onPress` wins.
- href?: string — Opens this URL with `Linking`, as core's `href` makes the button a link.
- children?: ReactNode
- style?: ViewStyle

### Skeleton
A pulsing placeholder while content loads.
Mixins: FlexProps, SpacingProps.
Also takes React Native's ViewProps.
- shape?: "line" | "circle" | "block" = "line"
- size?: TShirtSizes = "m"
- delay?: number = 0 — Milliseconds before the pulse starts, to stagger several skeletons.

## Hooks

- `useChatScreen`: `(): ChatScreenContextValue`
- `useFormPending`: `(): boolean`
- `useIcons`: `(): Record<string, NativeIcon>`
- `useNavStyle`: `(): { inNav: boolean; sizes: { readonly height: "32"; readonly x: "8"; readonly gap: "2"; readonly iconGap: "8"; readonly text: "s"; readonly section: "xs"; readonly inset: "12"; } | { readonly height: "40"; readonly x: "16"; readonly gap: "4"; readonly iconGap: "12"; readonly text: "m"; readonly section: "s"; readonly inset: "24"; } | { readonly height: "48"; readonly x: "16"; readonly gap: "4"; readonly iconGap: "12"; readonly text: "m"; readonly section: "s"; readonly inset: "24"; }; density: NavDensity; variant: NavVariant; rail: boolean; tabs: boolean; actionLabels?: Partial<RowActionLabels> | undefined; }`
- `useToast`: `(): ToastContextValue`
- `useTheme`: `(): OnceTheme`
- `useThemeChoice`: `(): ThemeChoice`

## Mixins

### FlexProps
- pointerEvents?: "none" | "all" | "auto" | "box-none" | "box-only" — Core's values, plus React Native's `box-none` and `box-only`.
- direction?: "row" | "column" | "row-reverse" | "column-reverse"
- horizontal?, vertical?: Alignment
- center?, wrap?: boolean
- flex?: number
- background?: Colors | "surface" | "page" | "overlay" | "transparent"
- border?: BorderValue — `true` draws core's default border, `neutral-alpha-weak`.
- borderTop?: BorderValue — One side (or `X` = left and right, `Y` = top and bottom), as in core: a bottom tab bar's `borderTop`, a sticky header's `borderBottom`.
- borderRight?, borderBottom?, borderLeft?, borderX?, borderY?: BorderValue
- borderStyle?: "solid" | "dashed"
- borderWidth?: 1 | 2 | 4 | 8
- topRadius?: RadiusSize — One side's or one corner's radius, as core's; wins over `radius` there.
- rightRadius?, bottomRadius?, leftRadius?, topLeftRadius?, topRightRadius?, bottomLeftRadius?, bottomRightRadius?: RadiusSize
- shadow?: ShadowSize
- overflow?: "visible" | "hidden" | "scroll" — As on the web, `radius` alone does not clip children: pass `overflow="hidden"`.
- width?, height?, minWidth?, maxWidth?, minHeight?, maxHeight?: Size
- fill?, fillWidth?, fillHeight?, fit?, fitWidth?, fitHeight?: boolean
- aspectRatio?: number | string
- position?: "relative" | "absolute" | "static" — React Native has no `fixed` or `sticky`; `relative` is the default, as in core.
- top?: SpacingToken | number — Offsets: a spacing token, or a number of rem, as in core.
- right?, bottom?, left?: SpacingToken | number
- opacity?: Opacity
- zIndex?: ZIndex | `${ZIndex}`
- hide?: boolean — Renders nothing, as core's `display: none`.
- dark?: boolean — Renders only while the theme is dark (or light); changes no colours.
- light?: boolean
- safeArea?: boolean | SafeAreaEdge[] — Adds the safe-area insets from `ThemeProvider`'s `insets` to the padding on these edges (`true` for all four): the native side of core's `--safe-area-*` tokens.
- xl?: FlexBreakpointProps — Breakpoint overrides, as in core: each applies at and below its max-width (`xs` 480, `s` 768, `m` 1024, `l` 1440; `xl` everywhere), larger first so the smaller wins.
- l?, m?, s?, xs?: FlexBreakpointProps
- radius?: RadiusSize
- style?: StyleProp<ViewStyle>

### SpacingProps
- padding?, paddingLeft?, paddingRight?, paddingTop?, paddingBottom?, paddingX?, paddingY?, margin?, marginLeft?, marginRight?, marginTop?, marginBottom?, marginX?, marginY?, gap?: SpacingValue

### TextProps
- style?: TextStyle | TextStyle[]
- maxWidth?: number | SpacingToken | Length | `${number}ch` — The longest a line gets: a token, points or a length.
- textVariant?: TextVariant — The typography preset, `${family}-${weight}-${size}` (`"body-default-m"`, `"heading-strong-l"`), as in core 3.0 (2.x and the first native preview called it `variant`).
- onBackground?, onSolid?: `${ColorScheme}-${ColorWeight}`
- letterSpacing?: LetterSpacing | `${number}em` | Length — Space between the letters: a step (`"tight"`, `"wide"`) or a length, best in `em` (`"0.08em"`).
- uppercase?: boolean — Set in capitals; the text itself stays as written.
- align?: "left" | "center" | "right" | "justify"
- truncate?: boolean — One line, ending in an ellipsis.
- family?: TextType — Swaps the preset's family and keeps its size and weight, as in core.
- weight?: TextWeight — Swaps the preset's weight and keeps the rest, as in core.

## Types

```ts
type Alignment = "start" | "center" | "end" | "between" | "around" | "even" | "stretch"
type BorderValue = Colors | "surface" | "transparent" | boolean
type BuiltInIconName = one of the names listed under Icons
type ButtonCorners = "none" | "top" | "right" | "bottom" | "left" | "top-left" | "top-right" | "bottom-right" | "bottom-left"
type ButtonVariant = "primary" | "secondary" | "tertiary" | "ghost" | "link" | "subtle"
type Colors = `${ColorScheme}-${ColorWeight}` | `${ColorScheme}-alpha-${ColorWeight}`
type ColorScheme = "neutral" | "brand" | "accent" | "info" | "danger" | "warning" | "success"
type ColorWeight = "weak" | "medium" | "strong"
type CondensedTShirtSizes = "s" | "m" | "l"
type EmptyStateSize = "s" | "m" | "l"
type FlexBreakpointProps = Pick< FlexProps, | "direction" | "horizontal" | "vertical" | "center" | "wrap" | "flex" | keyof SpacingProps | "top" | "right" | "bottom" | "left" | "width" | "height" | "maxWidth" | "minWidth" | "minHeight" | "maxHeight" | "fit" | "fitWidth" | "fitHeight" | "fill" | "fillWidth" | "fillHeight" | "aspectRatio" | "background" | "border" | "borderTop" | "borderRight" | "borderBottom" | "borderLeft" | "borderX" | "borderY" | "borderStyle" | "borderWidth" | "radius" | "topRadius" | "rightRadius" | "bottomRadius" | "leftRadius" | "topLeftRadius" | "topRightRadius" | "bottomLeftRadius" | "bottomRightRadius" | "shadow" | "opacity" | "zIndex" | "pointerEvents" | "dark" | "light" | "position" | "hide" | "overflow" | "style" >
type FlexProps = Flex props
type IconButtonProps = IconButton props
type IconLibraryOverrides = {} (an app augments it to register its own icon names)
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
type IconSlot = IconName | ReactNode
type InfiniteScrollLabels = { loading: string; failed: string; retry: string }
type InputType = "text" | "password" | "email" | "tel" | "url" | "number" | "search"
type Length = `${number}px` | `${number}rem`
type LetterSpacing = "tighter" | "tight" | "normal" | "wide" | "wider" | "widest"
type Opacity = 0 | 10 | 20 | 30 | 40 | 50 | 60 | 70 | 80 | 90 | 100
type RadiusSize = TShirtSizes | "full" | "none"
type ResponsiveSpacingToken = TShirtSizes
type SafeAreaEdge = "top" | "right" | "bottom" | "left"
type Schemes = "blue" | "indigo" | "violet" | "magenta" | "pink" | "red" | "orange" | "yellow" | "moss" | "green" | "emerald" | "aqua" | "cyan"
type SegmentedControlButton = { value: string; label?: ReactNode; prefixIcon?: IconSlot; suffixIcon?: IconSlot; disabled?: boolean; "aria-label"?: string }
type ShadowSize = TShirtSizes
type Size = number | SpacingToken | Length | `${number}%`
type SpacingProps = the SpacingProps mixin above
type SpacingToken = StaticSpacingToken | ResponsiveSpacingToken
type SpacingValue = SpacingToken | number | Length
type StaticSpacingToken = "0" | "1" | "2" | "4" | "8" | "12" | "16" | "20" | "24" | "32" | "40" | "48" | "56" | "64" | "72" | "80" | "104" | "128" | "160"
type TextSize = TShirtSizes
type TextType = "body" | "heading" | "display" | "label" | "code"
type TextVariant = `${TextType}-${TextWeight}-${TextSize}`
type TextWeight = "default" | "normal" | "medium" | "strong"
type Tone = ColorScheme
type TShirtSizes = CondensedTShirtSizes | "xs" | "xl"
type ZIndex = -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10
```

## Icons

academicCap, accessibility, adjustments, archive, arrowDown, arrowLeft, arrowRight, arrowUp, arrowUpRight, arrowsRightLeft, aspectRatio, at, backward, ball, ban, banknotes, barChart, beaker, bell, bolt, book, bookmark, briefcase, brush, bug, calendar, camera, candle, car, carabiner, cart, chat, check, checkBadge, checkCircle, checkbox, chevronDoubleLeft, chevronDoubleRight, chevronDown, chevronLeft, chevronRight, chevronUp, chevronUpDown, chevronsLeftRight, clipboard, close, code, coffee, columns, computer, copy, cpu, crop, cube, danger, dark, dislike, document, door, download, drag, dumbbell, edit, elevator, enter, externalLink, eye, eyeDropper, eyeOff, file, filter, fire, flag, folder, food, forward, gift, globe, grid, grip, heading, heart, help, hold, home, hourglass, idCard, image, inbox, info, key, language, layers, layout, leaf, lifebuoy, light, lightbulb, like, linearGauge, link, list, lock, lockOpen, lockers, logout, mail, map, mapPin, maximize, medal, megaphone, menu, message, microphone, minimize, minus, mobile, moreHorizontal, moreVertical, mountains, music, newspaper, opacity, organization, paperclip, paragraph, pause, paw, payment, people, person, personAdd, personRemove, phone, pieChart, play, plus, presentation, puzzle, radialGauge, redo, refresh, report, return, robot, rocket, ruler, scent, scissors, screen, search, security, send, settings, shoe, shoppingBag, sidebar, skipBack, skipForward, smiley, sofa, sparkle, stack, stairs, star, starFill, stop, store, swatch, symbol, table, tablet, tag, terminal, text, thermometer, ticket, time, toggle, trash, tree, trend, trendDown, trendUp, trophy, truck, tshirt, tv, undo, upload, video, volume, volumeOff, warning, washer, weight, wifi, window, wordmark, world, wrench, zoomIn, zoomOut

## Gotchas

- A list that can grow (orders, messages, customers) is never items mapped inside a Scroller. Loaded a page at a time it is an InfiniteScroll (items, renderItem, loadMore); held in full it is React Native's FlatList with keyExtractor and ItemSeparatorComponent={Line}.
- Table is for a few short columns that are compared side by side. Records on a phone are usually rows instead: a FlatList or InfiniteScroll (a Column for a short list), each a Row (a Card direction="row" when it opens something) with an Avatar or Icon, a Column flex={1} of two Texts, and a Tag or the value at the end, a Line between rows.
- Card is a Column by default (direction="column"), with an l radius and a neutral border: a row card needs direction="row", and a pressable list row also radius="none" border="transparent" background="transparent".
- Badge and Chip are Tag: variant="announce" with arrow for the pill that leads somewhere; selected with onPress for a filter chip; onRemove adds a remove button.
- State props are core 3.0's: checked/defaultChecked/onCheckedChange (Switch, Checkbox, RadioButton), value/defaultValue/onValueChange (Input, Select, SegmentedControl, RadioGroup, Tabs), open/defaultOpen/onOpenChange (Select, Accordion). onToggle, onChange and isChecked are older names and type errors.
- Color is tone, look is variant: Button variant="secondary" tone="danger", Tag tone="success", Feedback tone="warning", addToast({ tone: "success", message }). variant="danger" was 2.x.
- A screen scrolls in Scroller direction="column" flex={1}, whose padding and gap lay out the content; onRefresh adds pull to refresh and keyboard keeps a focused field in view. A row of chips that scrolls sideways is a Scroller as it is ("row" is the default).
- Every string is in Text or Heading, with textVariant (not variant) for the preset and onBackground for the color. A number shown big is Text textVariant="display-strong-s".
- Colors are semantic tokens ({scheme}-{weight}, -alpha- for a tint), never hex or rgb. On your own React Native view use theme.color("brand-solid-strong") from useTheme().

## Quality bar

- Each row a Card direction="row" with radius="none" border="transparent" background="transparent", paddingX="20" paddingY="12": Avatar or icon, a Column flex={1} of a truncated label-strong-m and a body-default-s subline, the value and a size="s" Tag at the end
- Title, search and filter above the FlatList, not inside it, with a Line under them
- Input type="search" size="s" with a search Icon as prefix; the filter a SegmentedControl of two to four options
- ListEmptyComponent is an EmptyState size="s": an icon, a title and the action that fills or resets the list
- RefreshControl tinted with theme.color("neutral-on-background-weak")
- When the list comes from a server a page at a time, InfiniteScroll in place of FlatList: loadMore, onRefresh and ListEmptyComponent are its props

## Gold example (`examples/list.tsx`)

```tsx
/**
 * Gold example: list
 * Target: a title, a search field, a filter, a FlatList of pressable rows
 * with a status tag on each, pull to refresh, a sheet with the record's details
 * and an empty state with the action that fills the list.
 */

import {
  Avatar,
  Button,
  Card,
  Column,
  Dialog,
  EmptyState,
  Heading,
  Icon,
  Input,
  Line,
  Row,
  SegmentedControl,
  Tag,
  Text,
  type Tone,
  useTheme,
} from "@once-ui-system/native";
import { useMemo, useState } from "react";
import { FlatList, RefreshControl } from "react-native";

type Status = "ready" | "brewing" | "collected";

interface Order {
  id: string;
  customer: string;
  initials: string;
  items: string;
  total: string;
  status: Status;
}

const STATUS: Record<Status, { label: string; tone: Tone }> = {
  ready: { label: "Ready", tone: "success" },
  brewing: { label: "Brewing", tone: "warning" },
  collected: { label: "Collected", tone: "neutral" },
};

const ORDERS: Order[] = [
  {
    id: "1042",
    customer: "Anna Kovács",
    initials: "AK",
    items: "Flat white, croissant",
    total: "€6.40",
    status: "ready",
  },
  {
    id: "1043",
    customer: "Bence Tóth",
    initials: "BT",
    items: "Oat latte",
    total: "€4.20",
    status: "brewing",
  },
  {
    id: "1044",
    customer: "Clara Weiss",
    initials: "CW",
    items: "Espresso ×2",
    total: "€5.00",
    status: "collected",
  },
];

function OrderRow({ order, onPress }: { order: Order; onPress: () => void }) {
  const status = STATUS[order.status];
  return (
    <Card
      direction="row"
      radius="none"
      border="transparent"
      background="transparent"
      paddingX="20"
      paddingY="12"
      gap="12"
      vertical="center"
      onPress={onPress}
    >
      <Avatar value={order.initials} size="m" />
      <Column flex={1} gap="2">
        <Text textVariant="label-strong-m" truncate>
          {order.customer}
        </Text>
        <Text textVariant="body-default-s" onBackground="neutral-weak" truncate>
          #{order.id} · {order.items}
        </Text>
      </Column>
      <Column horizontal="end" gap="4">
        <Text textVariant="label-strong-s">{order.total}</Text>
        <Tag size="s" tone={status.tone} label={status.label} />
      </Column>
    </Card>
  );
}

export function OrdersScreen() {
  const theme = useTheme();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"open" | "all">("open");
  const [refreshing, setRefreshing] = useState(false);
  const [selected, setSelected] = useState<Order | null>(null);

  const orders = useMemo(
    () =>
      ORDERS.filter((order) => filter === "all" || order.status !== "collected").filter((order) =>
        `${order.customer} ${order.id}`.toLowerCase().includes(query.trim().toLowerCase()),
      ),
    [filter, query],
  );

  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 800);
  };

  return (
    <Column fill background="page" safeArea={["top"]}>
      <Column paddingX="20" paddingTop="12" paddingBottom="16" gap="16">
        <Heading textVariant="heading-strong-xl">Orders</Heading>
        <Input
          label="Search orders"
          type="search"
          size="s"
          value={query}
          onValueChange={setQuery}
          prefix={<Icon name="search" size="s" onBackground="neutral-weak" />}
        />
        <SegmentedControl
          value={filter}
          onValueChange={(value) => setFilter(value as "open" | "all")}
          buttons={[
            { value: "open", label: "Open" },
            { value: "all", label: "All" },
          ]}
        />
      </Column>
      <Line />
      <FlatList
        data={orders}
        keyExtractor={(order) => order.id}
        renderItem={({ item }) => <OrderRow order={item} onPress={() => setSelected(item)} />}
        ItemSeparatorComponent={Line}
        ListEmptyComponent={
          <EmptyState
            size="s"
            icon="search"
            title="No orders match your search"
            action={
              <Button
                variant="secondary"
                size="s"
                label="Clear search"
                onPress={() => setQuery("")}
              />
            }
          />
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refresh}
            tintColor={theme.color("neutral-on-background-weak")}
          />
        }
        contentContainerStyle={{ flexGrow: 1 }}
      />

      <Dialog
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={selected ? `Order #${selected.id}` : undefined}
        description={selected?.customer}
        footer={
          <Row gap="12" fillWidth>
            <Button variant="secondary" label="Close" fillWidth onPress={() => setSelected(null)} />
            <Button label="Mark collected" fillWidth onPress={() => setSelected(null)} />
          </Row>
        }
      >
        {selected && (
          <Column gap="8" paddingY="8">
            <Row horizontal="between">
              <Text onBackground="neutral-medium">{selected.items}</Text>
              <Text textVariant="label-strong-m">{selected.total}</Text>
            </Row>
            <Row>
              <Tag tone={STATUS[selected.status].tone} label={STATUS[selected.status].label} />
            </Row>
          </Column>
        )}
      </Dialog>
    </Column>
  );
}
```
