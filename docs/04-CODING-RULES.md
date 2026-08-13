# 04 — Coding Rules

> Rules every agent and developer must follow when writing code for Cansy.

---

## General

1. **Prefer simple, maintainable architecture** over clever architecture.
2. **Minimize scope** — smallest correct diff. Do not add unrelated code.
3. **TypeScript strict** everywhere. **No `any`.**
4. **Validate all external input** with Zod.
5. **Keep files small** and responsibilities focused.
6. **Do not add a dependency** unless it clearly reduces complexity.
7. **Match existing conventions** in the codebase before introducing new patterns.

---

## Monorepo

- Mobile and API in separate `apps/` packages.
- Shared types and validation in `packages/`.
- Import shared code via package names, not relative cross-app paths.

---

## Mobile (Expo)

### Structure
- Screens in `apps/mobile/app/` (Expo Router file-based routing)
- Reusable UI in `apps/mobile/components/`
- Feature logic in `apps/mobile/features/`
- API calls in `apps/mobile/services/` or feature hooks
- Theme from `design/theme.ts` (copy or import into mobile lib)

### Rules
- Use Expo Router for navigation — stack inside tabs
- TanStack Query for server state
- Zustand only for lightweight client state (theme preference, onboarding flag)
- Expo Secure Store for auth tokens
- Never expose API keys in mobile bundle
- All user-facing strings via i18n — Turkish default
- Use `expo-blur` for glass surfaces
- Platform-specific code only when necessary

### Components to build first (design system)
```
AtmosphereBackground
GlassCard
PrimaryButton
DangerButton
GhostButton
SubscriptionRow
CountdownBadge
CansyScorePill
FloatingTabBar
AIBanner
SectionLabel
```

---

## Backend (Fastify)

### Structure
- One module per domain under `apps/api/src/modules/`
- Business logic in services, not route handlers
- Prisma client in dedicated db module
- Jobs in `apps/api/src/jobs/`

### Rules
- REST for MVP
- Authenticate every protected route
- Enforce ownership: user can only access their own data
- Consistent error response shape
- Hash passwords with strong modern algorithm
- Rate limit `/auth/*` and `/ai/*`
- File uploads: validate MIME, limit size, private storage, delete temp files
- Never log: full statements, screenshots, tokens, credentials

---

## Financial & Date Logic

**MUST be deterministic application code. Never AI.**

Write unit tests for:
- Monthly / annual / cycle normalization
- Renewal date calculation
- Recurring transaction detection
- Cansy Score (versioned function)
- Savings (confirmed vs projected)
- Cancellation routing

```typescript
// Good — deterministic
export function annualize(amount: number, cycle: BillingCycle): number { ... }

// Bad — asking AI to calculate
const savings = await ai.calculateSavings(subscriptions);
```

---

## AI Integration

```typescript
// Required flow
const raw = await aiProvider.extract(document);
const validated = ExtractSchema.parse(raw);  // Zod
const candidate = mapToCandidate(validated);
// → return to client for user review
// → only persist after user confirms
```

- AI behind `AIProvider` interface
- Mock in tests
- Insights: pass pre-calculated numbers to AI for text generation only

---

## Data & Catalog

- Provider catalog in **database**, seeded via migration/script
- Cancellation URLs/methods in database — **never hardcoded in UI**
- Unknown providers: `custom_provider` flow

---

## Database

- Prisma migrations from day one
- Never edit production DB manually
- Store `cansScore` + `cansScoreVersion` on subscriptions
- Distinguish savings events: confirmed vs projected via `reason` field

---

## Environment & Secrets

- `.env` never committed
- `.env.example` always maintained
- Secrets only on backend
- Mobile gets API base URL only (no AI keys)

---

## Git

- Do not commit unless user asks
- Do not update git config
- No force push to main

---

## Error Handling

User-friendly Turkish messages:

| Context | Message |
|---------|---------|
| PDF fail | "Bu PDF okunamadı. Farklı bir ekstre dene veya manuel ekle." |
| Image fail | "Abonelik tanımlanamadı. İncele veya manuel gir." |
| Cancel URL fail | "İptal sayfası açılamadı. Talimatlar kaydedildi." |
| AI low confidence | "AI bu aboneliği çıkaramadı. Dosyan değişmedi." |

---

## Testing

```bash
# Backend — required before merging critical paths
npm test --workspace=apps/api

# Test these specifically:
# - money math
# - date/renewal math
# - recurring detection
# - cansScore
# - savings
# - cancellation routing
```

Never assert on real AI output in automated tests.

---

## Code Review Checklist (self-check before finishing)

- [ ] No hardcoded colors (uses theme tokens)
- [ ] No hardcoded Turkish strings in reusable components
- [ ] No `any` types
- [ ] Input validated with Zod
- [ ] User ownership enforced
- [ ] AI output not written directly to DB
- [ ] Financial math has tests
- [ ] No secrets in code
- [ ] Matches design mockups for the screen built
- [ ] No features outside MVP scope
