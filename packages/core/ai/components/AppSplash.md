# AppSplash (from `@once-ui-system/blocks`)
Opening splash from app.json's entry: mascot, logo or spinner
- app: AppIdentity
- entry?: AppEntrySpec
- onComplete: () => void
- ready?: boolean = true
- status?: ReactNode

## Types

```ts
type AppEntrySpec = { signedIn?: "app" | "landing"; landing?: string; start?: string; splash?: AppSplashKind | false; minSplash?: number }
type AppIdentity = { name: string; logo?: string; wordmark?: string | { light: string; dark: string }; home: string }
type AppSplashKind = "mascot" | "logo" | "spinner"
```
