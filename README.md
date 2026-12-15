# Cansy

**Cancel before you pay** — Privacy-first subscription manager for iOS and Android.

Help users discover, track, understand, and cancel recurring subscriptions without connecting bank accounts or email.

## Screens

<p align="center">
  <img src="design/mockups/v4-02-brand-auth.png" alt="Splash, onboarding, and sign in" width="880" />
</p>

<p align="center">
  <img src="design/mockups/v4-01-atmosphere-dashboard.png" alt="Home dashboard" width="300" />
</p>

<p align="center">
  <img src="design/mockups/v4-03-subscriptions.png" alt="Subscriptions, detail, and renewals" width="880" />
</p>

---

## For AI Agents

**Start here:** [AGENTS.md](AGENTS.md)

| Doc | Content |
|-----|---------|
| [docs/01-PRODUCT.md](docs/01-PRODUCT.md) | Vision, MVP features, principles |
| [docs/02-ARCHITECTURE.md](docs/02-ARCHITECTURE.md) | Stack, monorepo, API, data model |
| [docs/03-DESIGN.md](docs/03-DESIGN.md) | Visual design v4 (soft glass) |
| [docs/04-CODING-RULES.md](docs/04-CODING-RULES.md) | TypeScript, testing, patterns |
| [docs/05-SCREENS-AND-FLOWS.md](docs/05-SCREENS-AND-FLOWS.md) | Screens, navigation, flows |
| [docs/06-DO-NOT.md](docs/06-DO-NOT.md) | Hard constraints |

## Design Assets

- [design/VISUAL_DESIGN_v4.md](design/VISUAL_DESIGN_v4.md) — Full visual spec
- [design/theme.ts](design/theme.ts) — Design tokens
- [design/mockups/](design/mockups/) — v4 screen references

## Stack

```
React Native + Expo + TypeScript
Node.js + Fastify + PostgreSQL + Prisma
```

## Quick Start

```bash
npm install
cp .env.example .env
npm run db:up
npm run db:migrate
npm run dev:api      # terminal 1
npm run dev:mobile   # terminal 2
```

See [docs/DEVELOPMENT.md](docs/DEVELOPMENT.md) for details.

## Status

**Phase 1 (Foundation)** — monorepo, API auth, Prisma schema, mobile shell + design system.
