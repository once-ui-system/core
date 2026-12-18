# MascotPanelWorking (from `@once-ui-system/blocks`)
MascotPanel group: none, cube or d20 while thinking, with sides and face; inside a MascotPanelRoot
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- title, description?: ReactNode | false
- rows?: MascotPanelVisibility["working"]

## Types

```ts
type MascotPanelVisibility = { preview?: { section?: boolean; state?: boolean; mood?: boolean; actions?: boolean }; body?: { section?: boolean; seed?: boolean; color?: boolean; roundness?: boolean; aspect?: boolean; surface?: boolean; medium?: boolean; }; eyes?: { section?: boolean; eyes?: boolean; eyeSize?: boolean; eyeSpacing?: boolean; eyeHeight?: boolean; eyeColor?: boolean; }; face?: { section?: boolean; mouth?: boolean; brows?: boolean; cheeks?: boolean }; accessories?: { section?: boolean; accessories?: boolean; accessoryColor?: boolean }; working?: { section?: boolean; working?: boolean; sides?: boolean; face?: boolean }; motion?: { section?: boolean; personality?: boolean } }
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
