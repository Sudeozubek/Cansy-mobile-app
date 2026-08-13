# 01 — Product

> Source of truth for **what** Cansy is and **what** it must do in MVP.

---

## Vision

**Cansy** is a privacy-first mobile subscription manager for iOS and Android.

It does **not** process payments, replace providers, or require bank/email connections.

### Core promise

> **Know what you're paying for. Cancel before you pay again.**

### Positioning

Action-oriented subscription manager — **not** a passive calendar.

### Core loop

```
DISCOVER → UNDERSTAND → REMIND → ACT → SAVE
```

---

## Target User

- Multiple digital subscriptions across App Store, Google Play, and web
- Forgets renewal dates
- Wants one dashboard without giving bank/email access
- Cares about privacy

**Example:** Spotify, Netflix, ChatGPT, Canva, iCloud, random apps — all in one place, no third-party account access.

---

## Product Principles

### 1. Privacy-first
User explicitly provides data. No bank OAuth, open banking, Gmail/Outlook, or provider OAuth.

### 2. User controls source of truth
App never pretends to read every third-party subscription directly.

Data sources:
- Manual entry
- Curated provider catalog
- PDF/statement import
- Screenshot/image import

### 3. Action over information
Every upcoming renewal leads to an actionable experience — especially **Cancel Subscription**.

### 4. Mobile-first
Native, polished feel on iOS and Android.

### 5. AI as assistant, not database
AI: extract, normalize, classify, explain.  
**Never** AI for: money math, renewal dates, billing arithmetic, Cansy Score.

---

## MVP Features (P0)

### Authentication
- Email/password or passwordless
- Session/token management
- Profile, logout, delete account

### Subscription Management (CRUD)
Fields: provider, category, plan, price, currency, billing cycle, start date, next renewal, cancellation destination/method, notes, source, status.

Status: `active` | `pending_cancel` | `cancelled` | `paused`  
Source: `manual` | `pdf` | `image` | `imported`

### Provider Catalog
Database-driven (not hardcoded in UI). Categories: Streaming, Music, AI, Productivity, Cloud, Design, Fitness, Education, Gaming, News, Software, Other.

Each provider: name, slug, logo, category, plans, cancellation metadata.

### Manual Add Flow
```
Add → Search provider → Select plan → Confirm price → Renewal date → Save
```
Target: under 30 seconds for known providers.

### PDF Import
```
PDF → extract → normalize → recurring detection → candidates → user confirms → save
```
Never auto-add all charges.

### Image/Screenshot Import
```
Image → OCR/Vision → structured candidate → user edits → confirms → save
```

### Renewal Reminders
Default: 3 days before. Options: 1, 3, 7, 14 days. MVP channel: push only.

### Cancellation Router
Methods: `direct_url` | `app_store` | `google_play` | `website` | `support` | `manual_instruction`

Flow:
1. User taps **Aboneliği İptal Et**
2. App opens correct destination
3. On return: "İptal ettin mi?" → Evet / Henüz değil / Tut
4. If confirmed: mark cancelled, calculate savings, preserve history

**Never** claim cancellation succeeded without user confirmation.

### Savings Engine
Track: monthly spend, annual spend, avoidable future spend, confirmed savings.

**Confirmed** vs **Potential** savings must be clearly distinct — never confused.

### Cansy Score (0–100)
Deterministic, explainable, versioned (`healthScore` + `healthScoreVersion`).

Factors: price relative to portfolio, billing frequency, upcoming renewal, user flags, price increases, cancellation history.

**Do NOT** factor in usage unless real usage data exists.

Bands:
- 80–100: İyi
- 50–79: İncele
- 0–49: Dikkat

### Dashboard
Monthly cost, annualized cost, upcoming renewals, savings, potential savings, Cansy Score summary, active count, period change, recent activity.

---

## AI Features (MVP)

### Document extraction
AI returns structured JSON only → schema validation → candidate → user confirmation.

### Merchant normalization
Deterministic aliases → fuzzy match → AI fallback (prefer deterministic).

### Insights
AI generates text from **pre-calculated** numbers. AI does not do arithmetic.

---

## Localization

- **Primary language:** Turkish
- **Architecture:** i18n-ready for English
- **Currencies:** TRY, USD, EUR (extensible)
- Never hardcode UI copy in reusable components

---

## Explicit Non-Goals (MVP)

Do NOT build:
- Bank OAuth / open banking
- Email inbox scanning
- Auto third-party cancellation
- Payment processing
- Marketplace
- Microservices / Kubernetes
- Redis (unless measured need)
- Enterprise multi-tenant
- Usage tracking without data
- Payment method display in UI
- **Consumer admin UI inside mobile** (use web admin — [07-ADMIN-PANEL.md](./07-ADMIN-PANEL.md))

---

## Post-MVP: Admin Panel

Internal **web** dashboard in the same monorepo (`apps/admin`), not a separate repo. Shares API + packages with mobile.

Includes: user lifecycle (register, last login, inactivity tiers), engagement analytics, multi-channel notifications (push → email → SMS), support tickets, LLM config UI, full sidebar ops modules.

Scope and phases: [07-ADMIN-PANEL.md](./07-ADMIN-PANEL.md).

---

## Success Criteria

1. Create account
2. Add common subscription < 30s
3. Add unknown subscription manually
4. Upload PDF → review candidates → import
5. Upload screenshot → extract → import
6. Receive renewal reminder
7. Cancel → correct destination
8. Confirm cancellation → see savings
9. See Cansy Score
10. Works on iOS + Android

---

## Differentiation

| Others say | Cansy says |
|------------|------------|
| "We list your subscriptions" | "We help you cancel before you pay" |
| Connect your bank | No bank needed |
| Passive tracker | Action-oriented manager |
| Opaque savings | Confirmed vs potential, deterministic |
