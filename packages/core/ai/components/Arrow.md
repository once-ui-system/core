# Arrow
Small arrow that slides in while its trigger element is hovered, on a card or link
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- trigger?: string
- scale?: number = 0.8
- color?: "onBackground" | "onSolid" = onBackground
- as?: "div" | "span"

## Gotchas

- Button arrowIcon and Tag arrow need no id or trigger: the arrow follows the hover and keyboard focus of the link or button around it. A standalone Arrow in a card follows the card when the card is a link or has data-arrow-trigger; pass trigger only for an element that is not an ancestor.

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
