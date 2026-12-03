# Starting an app

A new signed-in app (sidebar, top bar, content panel) starts from this folder: a working Next.js App Router setup with Once UI's CSS, fonts, providers and theme in `src/app/layout.tsx`, the shell mounted once in `src/app/(app)/layout.tsx`, and two pages. Copy it over the create-next-app files, then edit it rather than rewriting it:

```bash
cp -r "$(node -p "require('path').dirname(require.resolve('@once-ui-system/core/package.json'))")/ai/starters/app/src/." src/ && rm -f src/app/page.module.css src/app/globals.css
```

The `node -p` part finds the installed package wherever it is, so the copy also works in an npm or pnpm workspace that hoists it out of the app's own `node_modules`. No `src/` folder? Copy into the project root instead.

Can't run shell commands (you can only read files and reply with code)? Then nothing was copied, and an import of `AppShell` or `resources/app` breaks the build. Write the starter files your code imports (`components/AppShell.tsx`, `resources/app.ts`) in your reply: `ai/bundles/app-shell.md` carries them as its gold example. Keep the project's own `app/layout.tsx`, and import only files you write or have opened in the project.

The copy takes `src/` only. Keep the project's own `next.config` (with whatever create-next-app put there, such as `cacheComponents`) and add one entry to it, `experimental.optimizePackageImports: ["@once-ui-system/core"]`, as `next.config.ts` here does; do not replace the file with the starter's. Without it, every route that imports the package root from a server component ships about 110 kB of extra JavaScript under webpack. Under Turbopack (the default for `next build` in Next 16) that setting does nothing and is not needed: the package's entry points list their exports by name, so importing from the package root ships only the components a route uses. Each component's own path, `@once-ui-system/core/components/Button`, also works, as the starter's layout and pages show.

- `src/resources/app.ts`: product name, user and nav. The sidebar, breadcrumb and ⌘K palette all read it. Each nav href needs a page under `src/app/(app)/`; copy `home/page.tsx`.
- `src/resources/once-ui.config.ts`: brand, accent, neutral and `defaultTheme`, which is what a first visit sees: the starter's `"system"` follows the device, `"dark"` or `"light"` opens in that theme whatever the device says. `theme` itself stays `"system"`, or the theme switch stops working. Primary buttons take the brand colour only with `solid: "color"`; the starter's `"contrast"` draws them black or white whatever the brand. An exact brand colour is `brand: "custom", brandSeed: "#0F766E"` with your hex: that colour is step 500, which every brand solid uses in both themes, and the other steps are generated around it, so brand text stays readable. Show the brand on the page you are on with `<Nav tone="brand">`, which tints the current NavItem (the default is a grey fill). Use `brandScale` only for a brand book that fixes every shade, and number it dark to light (100 darkest, 1200 lightest, the reverse of Tailwind).
- `src/components/AppShell.tsx`: the frame. Change it only to change the frame; it already covers the app-shell bundle's quality bar.

Set the theme before the first page; the starter's gray, blue and `solid: "contrast"` read as unbranded. In `once-ui.config.ts` pick `brand` (or `brandSeed`), `neutral` and `solid: "color"`, and in `layout.tsx` give `--font-heading` its own family. An app used all day also sets `density: "compact"` and `border: "conservative"`. Then build each page from the bundle in `AGENTS.md` that fits it.
