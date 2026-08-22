# Cansy — Agent Development Guide

> **Read this file first.** You are building **Cansy**, a privacy-first subscription manager for iOS and Android.
> **Motto:** Cancel before you pay · *Ödemeden önce iptal et*

---

## Quick Links

| Document | Purpose |
|----------|---------|
| [docs/01-PRODUCT.md](docs/01-PRODUCT.md) | Product vision, users, core loop, MVP scope |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Tech stack, monorepo, API, data model, jobs |
| [docs/03-DESIGN.md](docs/03-DESIGN.md) | Visual design v4 — colors, glass, typography, components |
| [docs/04-CODING-RULES.md](docs/04-CODING-RULES.md) | TypeScript, testing, security, patterns |
| [docs/05-SCREENS-AND-FLOWS.md](docs/05-SCREENS-AND-FLOWS.md) | Screen list, navigation, user flows |
| [docs/06-DO-NOT.md](docs/06-DO-NOT.md) | Hard constraints — product, design, tech |
| [docs/07-ADMIN-PANEL.md](docs/07-ADMIN-PANEL.md) | Internal web admin — scope, monorepo, phases |
| [docs/08-PROGRESS.md](docs/08-PROGRESS.md) | **Oturum ilerlemesi** — yapılanlar, kalan işler |
| [docs/09-LAUNCH-CHECKLIST.md](docs/09-LAUNCH-CHECKLIST.md) | **Yayın öncesi checklist** — altyapı, test, mağaza |
| [design/VISUAL_DESIGN_v4.md](design/VISUAL_DESIGN_v4.md) | Full visual spec (source of truth) |
| [design/theme.ts](design/theme.ts) | Design tokens for React Native |
| [design/mockups/](design/mockups/) | v4 screen reference images |

---

## What Is Cansy?

Cansy helps users **discover, track, understand, and cancel** recurring subscriptions **without** connecting bank accounts or email.

**Core loop:** DISCOVER → UNDERSTAND → REMIND → ACT → SAVE

**Key differentiators:**
1. Privacy-first (no bank/email OAuth)
2. Fast import (PDF, screenshot, catalog, manual)
3. Cancellation Router (one tap → correct cancel destination)
4. Cansy Score (deterministic, explainable)
5. Savings engine (confirmed vs potential — never confused)

---

## Tech Stack (non-negotiable)

```
Mobile:  React Native + Expo + TypeScript + Expo Router
Backend: Node.js + Fastify + TypeScript
DB:      PostgreSQL + Prisma
Jobs:    pg-boss (Postgres-backed)
AI:      OpenAI (behind abstraction) — extraction/normalization only
```

Do **NOT** use FastAPI, Python backend, Redis (unless proven necessary), microservices, or Kubernetes.

---

## Repository Structure

```
cansy/
├── apps/mobile/          # Expo app
├── apps/api/             # Fastify API + Prisma
├── apps/admin/           # Web admin (Phase 6 — post-MVP)
├── packages/
│   ├── shared-types/
│   ├── validation/       # Zod schemas
│   └── config/
├── design/               # Visual spec + tokens + mockups
├── docs/                 # Agent documentation (this folder)
└── AGENTS.md             # You are here
```

---

## Agent Rules (summary)

### Product
- Do not add features outside MVP scope without explicit approval.
- Do not require bank/email/provider OAuth.
- Do not claim automatic cancellation or usage tracking without data.
- AI output → schema validation → candidate → **user confirmation** → database.

### Design
- Follow **design v4** (indigo + soft glass). See [docs/03-DESIGN.md](docs/03-DESIGN.md).
- Do **NOT** use electric blue `#1557FF`, forest green, coral wellness palette, or generic SaaS styling.
- Use `design/theme.ts` tokens — never hardcode colors in components.
- Turkish is the primary UI language. Externalize all strings.

### Code
- TypeScript strict everywhere. No `any`.
- Financial calculations, dates, Cansy Score, savings = **deterministic code**, never AI.
- Provider/cancellation data = database-driven, not hardcoded in UI.
- API keys only on backend. Never commit `.env`.
- Write tests for money, dates, score, recurring detection, cancellation routing.

### When unsure
1. Check [docs/06-DO-NOT.md](docs/06-DO-NOT.md)
2. Check mockups in `design/mockups/`
3. Prefer simple architecture over clever architecture
4. Minimize scope — smallest correct diff

---

## Development Phases

| Phase | Focus |
|-------|-------|
| 1 | Expo + navigation + design system + auth + API skeleton + Prisma |
| 2 | Provider catalog, manual add, list, detail, dashboard |
| 3 | Cancellation router, savings, Cansy Score, push reminders |
| 4 | PDF/image import, AI extraction, import review |
| 5 | Polish, i18n, dark mode, analytics **instrumentation**, store readiness; `User` lifecycle fields |
| 6 | **Web admin** (`apps/admin`) — full ops platform — see [docs/07-ADMIN-PANEL.md](docs/07-ADMIN-PANEL.md) |

Build phase by phase. Do not skip foundations. **Do not start `apps/admin` before Phase 5 MVP is complete** (schema prep in Phase 5 is OK).

---

## MVP Success Criteria

A user must be able to:
1. Create an account
2. Add a subscription in under 30 seconds
3. Import from PDF/screenshot with confirmation
4. Receive renewal reminder
5. Tap Cancel → reach correct destination
6. Confirm cancellation → see savings
7. See Cansy Score
8. Use on iOS and Android

---

## Copy Tone (Turkish)

Clear, calm, human. Examples:
- "Bu hafta ₺457 ödeme var."
- "3 gün sonra yenileniyor."
- "Bu ay ₺299 kurtardın."
- "Bankanı bağlamana gerek yok."
- "Bilgileri kaydetmeden önce incele."

No corporate language. No AI hype.
