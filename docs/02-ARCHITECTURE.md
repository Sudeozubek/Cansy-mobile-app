# 02 — Architecture

> Source of truth for **how** Cansy is built technically.

---

## Stack

| Layer | Technology | Notes |
|-------|------------|-------|
| Mobile | React Native + Expo + TypeScript | Expo Router for navigation |
| Admin | Next.js or Vite + React + TypeScript | Internal web only — Phase 6 |
| State | TanStack Query + Zustand | Server state + light client state |
| Storage | Expo Secure Store | Auth tokens |
| Notifications | Expo Notifications | Push in MVP |
| Backend | Node.js + Fastify + TypeScript | REST API |
| ORM | Prisma | Migrations from day one |
| Database | PostgreSQL (Supabase hosted) | Prisma `DATABASE_URL` + `DIRECT_URL` |
| Jobs | pg-boss | Reminders, scheduling |
| Validation | Zod | Shared with packages/validation |
| AI | OpenAI (abstracted) | Extraction/normalization only |

**Do NOT use:** FastAPI, Python backend, two backend languages, Redis (initially), microservices.

---

## Monorepo Structure

```
cansy/
├── apps/
│   ├── mobile/
│   │   ├── app/                 # Expo Router screens
│   │   ├── components/          # Shared UI (GlassCard, Button, etc.)
│   │   ├── features/            # Feature modules
│   │   ├── hooks/
│   │   ├── lib/                 # API client, theme, i18n
│   │   ├── services/
│   │   ├── store/
│   │   └── assets/
│   │
│   └── api/
│       ├── src/
│       │   ├── modules/
│       │   │   ├── auth/
│       │   │   ├── admin/       # Phase 6 — role-gated ops
│       │   │   ├── subscriptions/
│       │   │   ├── providers/
│       │   │   ├── imports/
│       │   │   ├── notifications/
│       │   │   ├── cancellation/
│       │   │   ├── savings/
│       │   │   ├── dashboard/
│       │   │   └── ai/
│       │   ├── plugins/
│       │   ├── middleware/
│       │   ├── jobs/
│       │   └── server.ts
│       └── prisma/
│           ├── schema.prisma
│           └── migrations/
│   │
│   └── admin/                   # Phase 6 — internal web dashboard
│       ├── app/                 # Pages / routes
│       ├── components/
│       └── lib/                 # API client, auth
│
├── packages/
│   ├── shared-types/
│   ├── validation/              # Zod schemas shared mobile ↔ api
│   └── config/
│
├── design/
│   ├── VISUAL_DESIGN_v4.md
│   ├── theme.ts
│   └── mockups/
│
├── docs/
├── .env.example
└── package.json
```

---

## System Diagram

```
┌─────────────────────────────────────┐
│     React Native App (Expo)         │
│  Dashboard / Subscriptions / Import │
│  Notifications / Settings / Profile │
└──────────────────┬──────────────────┘
                   │ HTTPS REST (user JWT)
                   │
┌──────────────────┴──────────────────┐
│         Web Admin (Phase 6)         │
│  Users · Tickets · LLM settings     │
└──────────────────┬──────────────────┘
                   │ HTTPS REST (admin JWT)
                   ▼
┌─────────────────────────────────────┐
│      Node.js + Fastify API          │
│  Auth · Subscriptions · Catalog     │
│  Import · Reminders · Cancellation  │
│  Savings · Cansy Score · AI         │
│  Admin/* (role-gated)               │
└───────────┬──────────────┬──────────┘
            │              │
            ▼              ▼
┌─────────────────┐  ┌──────────────┐
│   PostgreSQL    │  │  OpenAI API  │
│     Prisma      │  │ (abstracted) │
└─────────────────┘  └──────────────┘
            │
            ▼
┌─────────────────────────────────────┐
│         pg-boss Jobs                │
│  Renewal reminders · Notifications  │
└─────────────────────────────────────┘
```

---

## Abstractions (required)

### AIProvider
```
AIProvider
├── OpenAIProvider
└── (GeminiProvider — later)
```
No scattered direct OpenAI calls.

### NotificationProvider
```
NotificationProvider
├── PushNotificationProvider    ← MVP
├── EmailNotificationProvider   ← post-MVP
└── SMSNotificationProvider     ← post-MVP
```

### DocumentParser
```
DocumentParser
├── PdfParser
├── ImageOcrParser
└── AiStructuredExtractor
```
Architecture must allow future on-device parsing without rewriting domain logic.

---

## Data Model

### User
`id, email, displayName, preferredCurrency, timezone, themePreference (system|light|dark), createdAt, updatedAt`

### SubscriptionProvider
`id, name, slug, category, logoUrl, description, isActive, createdAt, updatedAt`

### SubscriptionPlan
`id, providerId, name, defaultAmount, defaultCurrency, billingCycle, cancellationMethod, cancellationUrl, cancellationInstructions`

### Subscription
`id, userId, providerId, planId, customName, amount, currency, billingCycle, startDate, nextRenewalDate, status, cancellationMethod, cancellationUrl, notes, source, cansScore, cansScoreVersion, createdAt, updatedAt`

### ReminderPreference
`id, subscriptionId, daysBefore, channel, enabled`

### Notification
`id, userId, subscriptionId, type, channel, scheduledFor, sentAt, status, payload`

### CancellationEvent
`id, subscriptionId, userId, openedAt, confirmedAt, result (cancelled|not_cancelled|unknown)`

### ImportJob + ImportCandidate
Job tracks upload/processing. Candidates hold extracted data with confidence, user selection.

### SavingsEvent
Distinguishes projected vs confirmed savings with `reason` field.

---

## API Routes (REST)

```
POST   /auth/register
POST   /auth/login
POST   /auth/logout
GET    /me
PATCH  /me

GET    /providers
GET    /providers/:id
GET    /providers/:id/plans

GET    /subscriptions
POST   /subscriptions
GET    /subscriptions/:id
PATCH  /subscriptions/:id
DELETE /subscriptions/:id

POST   /subscriptions/:id/cancel/open
POST   /subscriptions/:id/cancel/confirm

GET    /dashboard
GET    /dashboard/savings
GET    /dashboard/renewals
GET    /dashboard/score

POST   /imports/pdf
POST   /imports/image
GET    /imports/:id
GET    /imports/:id/candidates
POST   /imports/:id/confirm

GET    /notifications/preferences
PATCH  /notifications/preferences

POST   /ai/subscription-insights
```

### API rules
- Validate all input (Zod)
- Authenticate protected endpoints
- Enforce user ownership on every resource
- Consistent error format
- Never log sensitive document contents, tokens, or credentials
- Rate limit auth and AI endpoints

---

## Import Pipelines

### PDF
```
Upload → validate → extract text/tables → normalize merchants →
detect recurring (deterministic rules, min 2 occurrences) →
generate candidates + confidence → user confirms → create subscriptions
```

Recurring detection does NOT require AI. Start deterministic.

### Image
```
Select → validate → OCR/Vision → schema validation →
normalize → preview → user edits → confirm → create
```

### AI flow (both)
```
AI → JSON schema validation → candidate → user confirmation → database
```
Never let free-form AI output mutate DB directly.

---

## Cansy Score Engine

- Versioned scoring function (`cansScoreVersion`)
- Deterministic inputs only
- Unit tested
- Store score + version on subscription record

---

## Savings Engine

- All calculations deterministic
- Annualize: monthly × 12, yearly as-is, normalize other cycles
- Label clearly: "Kurtardın" (confirmed) vs "Potansiyel" (projected)
- Never present projections as confirmed

---

## Notification System

- Canonical renewal datetime + timezone stored on backend
- Do NOT schedule based only on device clock
- Respect: timezone, quiet hours, disabled/cancelled subscriptions
- Default: 3 days before renewal

---

## Security

- Strong password hashing
- Secure session/token handling
- File upload: MIME validation, size limits, private storage, delete after processing
- API keys server-side only
- Never commit `.env` — provide `.env.example`

---

## Privacy Architecture

```
User uploads file → temporary private storage → parse/extract →
structured candidates → user confirms → delete raw file
```

Raw documents should be disposable. Backend works with structured data.

---

## Testing Requirements

### Backend unit tests
- Renewal calculations
- Billing cycle math
- Recurring transaction detection
- Cansy Score
- Savings calculations
- Cancellation routing

### Backend integration tests
- Auth, CRUD, PDF import, image import, notification scheduling

### Mobile
- Navigation, CRUD, notifications, deep links, file picker, offline states, accessibility

**Never** rely on AI output in deterministic tests. Mock AI providers.

---

## Development Phases

1. **Foundation** — Expo, navigation, design system, auth, API, Prisma
2. **Core** — Catalog, manual add, list, detail, dashboard
3. **Action** — Cancellation router, savings, Cansy Score, reminders
4. **Import** — PDF, image, AI extraction, review UI
5. **Polish** — Animations, dark mode, i18n, **analytics instrumentation** (sessions, screen views, login events), store readiness; schema prep for `User.role`, lifecycle fields
6. **Admin** — `apps/admin` full ops web panel — see [07-ADMIN-PANEL.md](./07-ADMIN-PANEL.md)
