# BalanceCard (from `@once-ui-system/blocks`)
A seller's available and pending payout balance per currency, with a slot for the payout action
- adapter: PayoutsAdapter
- action?: ReactNode

## Types

```ts
type Money = { amount: number; currency: string }
type Payout = { id: string; amount: number; currency: string; status: PayoutStatus; arrivalDate: string; method?: "standard" | "instant"; destination?: string | null; failureMessage?: string | null }
type PayoutAccount = { id?: string | null; status: PayoutAccountStatus; name?: string | null; country?: string | null; defaultCurrency?: string | null; chargesEnabled?: boolean; payoutsEnabled?: boolean; requirements?: string[]; dueBy?: string | null; dashboardUrl?: string | null }
type PayoutAccountStatus = "none" | "active" | "onboarding" | "restricted"
type PayoutBalance = { available: Money[]; pending: Money[] }
type PayoutStatus = "pending" | "failed" | "canceled" | "paid" | "in_transit"
type PayoutsAdapter = { getAccount: () => Promise<PayoutAccount>; onboardingLink?: (() => Promise<{ url: string; }>) | undefined; getBalance?: (() => Promise<PayoutBalance>) | undefined; listPayouts?: (() => Promise<Payout[]>) | undefined }
```
