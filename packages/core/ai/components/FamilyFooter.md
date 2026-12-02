# FamilyFooter (from `@once-ui-system/blocks`)
Footer a product family shares: brand band, link columns, sibling products row and a co-brand bar
Mixins: CommonProps, DisplayProps, FlexProps, SizeProps, SpacingProps, StyleProps.
- brand: FamilyFooterBrand
- current, legal?: string
- columns?: FamilyFooterColumn[] = []
- products?: FamilyProduct[] = familyProducts
- parent?: FamilyParent = familyParent
- year?: number
- social?: FamilyFooterSocial[] = []
- languageSwitch, decoration?: ReactNode
- themeSwitch?: boolean = true
- builtWith?: boolean
- width?: "s" | "m" | "l" = l
- labels?: FamilyFooterLabels

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type FamilyFooterBrand = { name: string; logo?: ReactNode; href?: string; tagline?: ReactNode; action?: { label: string; href: string }; extra?: ReactNode }
type FamilyFooterColumn = { title: string; links: FamilyFooterLink[] }
type FamilyFooterLabels = { moreFrom?: string; productBy?: string; builtWith?: string; family?: string; navigation?: string; legal?: string }
type FamilyFooterLink = { label: string; href: string; tag?: string }
type FamilyFooterSocial = { icon: IconName; label: string; href: string }
type FamilyParent = { name: string; href: string; mark?: string | ReactNode; legalHref?: string }
type FamilyProduct = { id: string; name: string; line: string; href: string; mark?: string | ReactNode; color?: string; live?: boolean }
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```

Mixin props are listed under Mixins in every bundle (`ai/bundles/page.md` when you have none).
