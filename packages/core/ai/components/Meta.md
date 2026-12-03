# Meta
Meta.generate: Next.js metadata with Open Graph and Twitter cards
Call: `Meta.generate(props)`
- title, description, baseURL: string
- path?: string = ""
- type?: "website" | "article" = website
- image, publishedTime, robots?: string
- author?: { name: string; url?: string; }
- canonical?: string | false
- noindex, nofollow?: boolean
- alternates?: Alternate[]
- ogRoutes?: Partial<OgRoutes>
Returns: "GeneratedMetadata"

## Types

```ts
type Alternate = { href: string; hrefLang: string }
type GeneratedMetadata = { metadataBase: URL; title: string; description: string; openGraph: { title: string; description: string; type: "website" | "article"; publishedTime?: string; /** Left out by `Meta.layout`. */ url?: string; images: { url: string; alt: string }[]; }; twitter: { card: "summary_large_image"; title: string; description: string; images: string[]; }; authors?: { name: string; url?: string }[]; robots?: string; alternates?: { canonical?: string; languages?: Record<string, string>; } }
type OgRoutes = { fetch: string; proxy: string; generate: string }
```
