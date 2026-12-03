# IconProvider
Adds icons to the built-in set or replaces them, by name, for Icon and every icon prop
- icons?: Partial<IconLibrary> | Record<string, IconComponent>
- solidIcons?: Partial<Record<IconName, IconComponent>> | Record<string, IconComponent>
- children: React.ReactNode

## Types

```ts
// type BuiltInIconName: the icon names listed under Types in every bundle
type IconComponent = ComponentClass<SVGProps<SVGSVGElement>, any> | FunctionComponent<SVGProps<SVGSVGElement>>
type IconLibrary = Record<IconName, IconComponent>
type IconName = BuiltInIconName | Extract<keyof IconLibraryOverrides, string>
```
