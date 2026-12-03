# AdapterProvider
The app's link and image components for every Once UI link and image; core/next's LayoutProvider installs Next's
- adapters: Partial<OnceUIAdapters>
- children: React.ReactNode

## Types

```ts
type AdapterImageProps = { src: string; alt: string; fill?: boolean; priority?: boolean; unoptimized?: boolean; width?: number; height?: number }
type AdapterLinkProps = { href: string; children?: React.ReactNode }
type OnceUIAdapters = { Link: React.ComponentType<AdapterLinkProps & React.RefAttributes<HTMLAnchorElement>>; Image: React.ComponentType<AdapterImageProps>; usePathname: () => string; useNavigate: () => (href: string) => void }
```
