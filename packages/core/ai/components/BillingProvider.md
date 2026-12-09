# BillingProvider (from `@once-ui-system/blocks`)
Loads billing for the billing blocks; owns the checkout and change dialogs; renderCheckout mounts Stripe's embedded form
- adapter: BillingAdapter
- labels?: BillingLabelsInput
- renderCheckout?: (props: RenderCheckoutProps) => ReactNode
- onChange?: (billing: BillingState | null) => void
- children: ReactNode

## Types

```ts
type BillingAdapter = { getBilling: () => Promise<BillingState>; previewChange?: ((items: BillingItem[]) => Promise<ChangePreview>) | undefined; startCheckout?: ((items: BillingItem[]) => Promise<CheckoutStart>) | undefined; changePlan?: ((priceKey: string) => Promise<void | BillingState>) | undefined; setAddon?: ((key: string, on: boolean) => Promise<void | BillingState>) | undefined; cancel?: (() => Promise<void | BillingState>) | undefined; resume?: (() => Promise<void | BillingState>) | undefined; listInvoices?: (() => Promise<Invoice[]>) | undefined; buyCredits?: ((packKey: string) => Promise<CheckoutStart>) | undefined; openPortal?: (() => Promise<{ url: string; }>) | undefined }
type BillingAddon = { key: string; name: string; description?: string; amount: number; currency?: string; interval?: BillingInterval; active: boolean }
type BillingInterval = "month" | "week" | "day" | "year"
type BillingItem = { kind: "plan"; priceKey: string; } | { kind: "addon"; key: string; on: boolean; } | { kind: "credits"; packKey: string; }
type BillingLabelsInput = { common?: { close: string; cancel: string; confirm: string; retry: string; failed: string; loading: string; done: string; }; interval?: { toggle: string; month: string; year: string; /** "/ month" after a price. */ per: Record<BillingInterval, string>; oneTime: string; }; plans?: { title: string; current: string; choose: string; upgrade: string; downgrade: string; free: string; trial: (days: number) => string; scheduled: (date: string) => string; noManage: string; }; status?: Record<SubscriptionStatus, string>; overview?: { title: string; plan: string; renews: string; nextPayment: string; ends: string; trialEnds: string; scheduled: (plan: string, date: string) => string; keepCurrent: string; pastDue: string; pastDueBody: string; updatePayment: string; cancelPlan: string; cancelTitle: string; cancelBody: (date: string) => string; cancelConfirm: string; cancelled: string; resume: string; resumed: string; manage: string; freeBody: string; }; change?: { title: string; dueNow: string; next: (date: string) => string; scheduledAt: (date: string) => string; confirm: string; changed: string; }; checkout?: { title: string; secure: string; complete: string; completeBody: string; noEmbed: string; }; addons?: { title: string; needsPlan: string; on: string; off: string; turnedOn: (name: string) => string; turnedOff: (name: string) => string; }; credits?: { title: string; unit: string; balance: string; refills: (date: string) => string; buy: string; buyOne: string; pack: (credits: string) => string; usage: string; unlimited: string; of: (used: string, limit: string) => string; }; invoices?: { title: string; empty: string; view: string; pdf: string; status: Record<InvoiceStatus, string>; sellerInfo: string; }; payouts?: { accountTitle: string; status: Record<PayoutAccountStatus, string>; setUp: string; continueSetUp: string; needs: string; dueBy: (date: string) => string; dashboard: string; chargesOn: string; payoutsOn: string; balanceTitle: string; available: string; pending: string; pendingInfo: string; listTitle: string; empty: string; arrives: (date: string) => string; arrived: (date: string) => string; instant: string; payoutStatus: Record<PayoutStatus, string>; }; upgrade?: { title: (feature: string) => string; body: string; action: string; }; formatMoney?: (amount: number, currency: string) => string; formatDate?: (iso: string) => string; formatNumber?: (value: number) => string }
type BillingPlan = { key: string; name: string; description?: string; features?: string[]; prices: PlanPrice[]; free?: boolean; badge?: string }
type BillingState = { currency: string; plans: BillingPlan[]; subscription: BillingSubscription | null; addons?: BillingAddon[]; credits?: CreditBalance | null; canManage?: boolean }
type BillingSubscription = { planKey: string; priceKey?: string | null; status: SubscriptionStatus; amount?: number | null; interval?: BillingInterval | null; currentPeriodEnd?: string | null; cancelAtPeriodEnd?: boolean; trialEndsAt?: string | null; scheduledChange?: ScheduledChange | null }
type ChangePreview = { currency: string; lines: ChangePreviewLine[]; dueNow: number; next?: { amount: number; at: string } | null; scheduledAt?: string | null }
type ChangePreviewLine = { label: string; amount: number }
type CheckoutStart = { clientSecret: string; } | { url: string; } | { completed: true; }
type CreditBalance = { balance: number; unit?: string; packs?: CreditPack[]; usage?: CreditUsage[]; refillsAt?: string | null }
type CreditPack = { key: string; credits: number; amount: number; currency?: string; badge?: string }
type CreditUsage = { label: string; used: number; limit?: number | null }
type Invoice = { id: string; number?: string | null; date: string; amount: number; currency: string; status: InvoiceStatus; description?: string | null; url?: string | null; pdfUrl?: string | null }
type InvoiceStatus = "open" | "draft" | "paid" | "void" | "uncollectible"
type PayoutAccountStatus = "none" | "active" | "onboarding" | "restricted"
type PayoutStatus = "pending" | "failed" | "canceled" | "paid" | "in_transit"
type PlanPrice = { key: string; amount: number; currency?: string; interval?: BillingInterval; usage?: string; trialDays?: number }
type RenderCheckoutProps = { clientSecret: string; onComplete: () => void }
type ScheduledChange = { planKey: string; priceKey?: string; at: string }
// type SubscriptionStatus is one of these strings: active trialing past_due unpaid incomplete incomplete_expired paused canceled
```
