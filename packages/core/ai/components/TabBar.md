# TabBar
Phone bottom navigation: the four most used places in thumb reach, hidden above a breakpoint where a Sidebar takes over
- aria-label: string
- showBelow?: TabBarBreakpoint | false = s
- spacer?: boolean = true
- variant?: "docked" | "floating" | "glass" = docked
- collapseOnScroll?: "none" | "shrink" | "hide" = hideOnScroll ? "hide" : "none"
- hideOnScroll?: boolean = false
- children: ReactNode

## Types

```ts
type TabBarBreakpoint = "s" | "l" | "m" | "xs"
```
