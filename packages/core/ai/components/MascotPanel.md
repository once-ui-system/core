# MascotPanel (from `@once-ui-system/blocks`)
Character designer for Mascot, editing a stored MascotDesign; or compose MascotPanelRoot and its parts
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- defaultValue?: MascotDesign
- storageKey?: string
- size?: StylePanelSize
- choices?: MascotPanelChoices
- value?: MascotPanelRootProps["value"]
- onValueChange?: MascotPanelRootProps["onValueChange"]
- labels?: MascotPanelLabels
- visibility?: MascotPanelVisibility
- preview?: "side" | "top" | "none" = side
- exports?: ReactNode
- stacked?: boolean

## Types

```ts
type EyeShape = "round" | "tile" | "pill" | "wide" | "dot"
// type GroupKey is one of these strings: body eyes working face motion preview accessories
// type MascotAccessory is one of these strings: key book camera box dumbbell scissors shoppingBag wrench badge antenna bow beanie headphones sprout helmet crown catEars partyHat cap hardHat chefHat beret topHat gradCap headband glasses scarf bowTie apron cup pottedPlant laptop paintbrush
type MascotDesign = { v: 1; color?: "brand" | "accent" | "neutral" | (string & {}); roundness?: number; aspect?: number; bodyPath?: string; surface?: "glossy" | "matte" | "flat" | "glass"; eyes?: "tile" | "pill" | "round" | "wide" | "dot" | { path: string }; eyeSize?: number; eyeSpacing?: number; eyeHeight?: number; eyeColor?: string; mouth?: "none" | "smile" | "dot" | "line"; brows?: boolean; cheeks?: boolean; personality?: "calm" | "default" | "bouncy"; accessory?: MascotAccessory[]; layers?: MascotIdentityLayer[]; accessoryColor?: string | Partial<Record<MascotAccessory, string>>; accessoryMark?: string; working?: "cube" | "d20"; sides?: MascotSides; face?: "3d" | "flat"; medium?: MascotMedium }
type MascotIdentityLayer = { d: string; fill?: string; stroke?: string; width?: number; cap?: "round" | "butt"; opacity?: number; transform?: string; clip?: boolean; place?: "back" | "on" | "front"; motion?: MascotLayerMotion; origin?: string }
// type MascotLayerMotion is one of these strings: float bob sway spin pulse flicker
// type MascotMedium is one of these strings: pixel vector fur plush clay lowpoly toon
// type MascotMood is one of these strings: neutral happy surprised sad skeptical wink focused determined love excited laughing embarrassed crying angry confused
type MascotPanelChoices = { accessories?: readonly MascotAccessory[]; mediums?: readonly MascotMedium[] }
type MascotPanelHeading = { title?: string; description?: string }
type MascotPanelLabels = { groups?: Partial<Record<GroupKey, MascotPanelHeading>>; rows?: Partial< Record< | "seed" | "color" | "roundness" | "aspect" | "surface" | "medium" | "eyes" | "eyeSize" | "eyeSpacing" | "eyeHeight" | "eyeColor" | "mouth" | "brows" | "cheeks" | "accessories" | "accessoryColor" | "working" | "sides" | "face" | "personality" | "state" | "mood", string > >; options?: { colors?: Partial<Record<Scheme | "custom", string>>; surface?: Partial<Record<NonNullable<MascotDesign["surface"]>, string>>; medium?: Partial<Record<MascotMedium, string>>; eyes?: Partial<Record<EyeShape, string>>; mouth?: Partial<Record<NonNullable<MascotDesign["mouth"]>, string>>; personality?: Partial<Record<NonNullable<MascotDesign["personality"]>, string>>; working?: Partial<Record<"none" | "cube" | "d20", string>>; sides?: Partial<Record<"classic" | "tints" | "mono", string>>; face?: Partial<Record<"3d" | "flat", string>>; state?: Partial<Record<MascotState, string>>; mood?: Partial<Record<MascotMood, string>>; accessories?: Partial<Record<MascotAccessory, string>>; }; actions?: Partial< Record< "more" | "randomize" | "reset" | "copyJson" | "copyJsx" | "downloadSvg" | "downloadPng", string > >; preview?: string; seedPlaceholder?: string; colorSwatch?: (name: string) => string }
type MascotPanelRootProps = MascotPanelRoot props
type MascotPanelVisibility = { preview?: { section?: boolean; state?: boolean; mood?: boolean; actions?: boolean }; body?: { section?: boolean; seed?: boolean; color?: boolean; roundness?: boolean; aspect?: boolean; surface?: boolean; medium?: boolean; }; eyes?: { section?: boolean; eyes?: boolean; eyeSize?: boolean; eyeSpacing?: boolean; eyeHeight?: boolean; eyeColor?: boolean; }; face?: { section?: boolean; mouth?: boolean; brows?: boolean; cheeks?: boolean }; accessories?: { section?: boolean; accessories?: boolean; accessoryColor?: boolean }; working?: { section?: boolean; working?: boolean; sides?: boolean; face?: boolean }; motion?: { section?: boolean; personality?: boolean } }
type MascotSides = "classic" | "tints" | "mono" | Partial<Record<"top" | "right" | "bottom" | "left" | "front" | "back", string>>
type MascotState = "idle" | "listening" | "thinking" | "speaking" | "sleeping"
type Scheme = "neutral" | "brand" | "accent"
type StylePanelSize = "s" | "m"
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
