# 07 — Admin Panel

> Source of truth for **internal operations**: user lifecycle, engagement, support, notifications, configuration, and analytics.  
> **Not** part of the consumer mobile app. This is a **full ops platform**, not a minimal CRUD screen.

---

## Summary

| Question | Answer |
|----------|--------|
| Separate repo? | **No** — same monorepo as mobile + API (`apps/admin`) |
| Inside mobile app? | **No** — separate web app, admin-only |
| Same backend? | **Yes** — `apps/api` with `/admin/*` routes + role checks |
| Complexity | **High** — sidebar modules, dashboards, segmentation, notification orchestration |
| When to start? | **Phase 6** (after mobile MVP Phase 5). **Instrumentation prep in Phase 5.** |

---

## Product intent

Admin must let the team:

1. **See every user’s journey** — registered when, last login, how often they open the app, where they spend time.
2. **Segment users** — never returned, dormant, casual, power users — and target each group differently.
3. **Operate support** — tickets, account actions, import failures.
4. **Send notifications** — push (MVP), email & SMS (when channels ship) from one place with templates and audience rules.
5. **Configure the system** — LLM keys/models, feature flags, provider catalog.

Mobile is the **data producer** (events, sessions, logins). Admin is the **control plane**.

---

## Monorepo layout

```
cansy/
├── apps/
│   ├── mobile/          # Expo — emits analytics + receives notifications
│   ├── api/             # Fastify — user routes + /admin/* + jobs
│   └── admin/           # Web admin — Phase 6
├── packages/
│   ├── shared-types/
│   └── validation/
└── docs/
```

See [02-ARCHITECTURE.md](./02-ARCHITECTURE.md) for system diagram.

---

## Sidebar information architecture

Full admin navigation (implement incrementally; structure is fixed early):

| Section | Sub-pages / tabs | Purpose |
|---------|------------------|---------|
| **Dashboard** | Overview, Live activity, Alerts | KPIs, charts, “users online”, failed jobs |
| **Users** | All users, Segments, User detail | Search, filters, lifecycle, actions |
| **Engagement** | Sessions, Screen heatmap, Funnels, Cohorts | Where users click, time on screen, retention |
| **Notifications** | Push, Email, SMS, Templates, Campaigns, Delivery log | Compose, schedule, segment, track opens |
| **Support** | Tickets, Import failures, Feedback | Resolve reports from mobile |
| **Subscriptions** | Catalog, Providers, Plans | Ops on provider DB (not user subs list only) |
| **Imports** | Jobs, AI extraction errors | Debug PDF/image pipeline |
| **AI & Settings** | LLM providers, Models, API keys, Routing rules | OpenAI / NVIDIA default, fallbacks |
| **System** | Feature flags, Audit log, Admin users, API health | Who changed what; super-admin |
| **Reports** | Exports, Scheduled reports | CSV export, weekly email to team |

**Users** is the hub for everything about a person — not a single flat table.

### Users module (detail)

**List view columns (sortable / filterable):**

- Email, display name, status (`active` \| `suspended` \| `deleted`)
- **Registered at** (`createdAt`)
- **Last login at** (`lastLoginAt`)
- **Last seen at** (`lastSeenAt`) — any API call or app foreground
- **Days inactive** — computed from `lastSeenAt`
- **Engagement tier** — `new` \| `inactive` \| `low` \| `medium` \| `high` (see below)
- Subscription count, import count, open tickets
- Push token registered (yes/no)
- Preferred language, timezone

**Filters:**

- Registered in last 7 / 30 days
- Last login: today, 7d, 30d, **never since register**, **> 30d ago**
- Engagement tier
- Has / has not completed onboarding
- Has / has not added a subscription
- Platform (iOS / Android)

**User detail page (tabs):**

| Tab | Content |
|-----|---------|
| Overview | Profile, status, tier, quick actions |
| Activity | Login history, session list, last screens |
| Subscriptions | Their subscriptions (read-only ops view) |
| Imports | Import jobs + outcomes |
| Notifications | Sent to this user + delivery status |
| Tickets | Support history |
| Admin actions | Suspend, restore, reset onboarding, delete, notes |
| Audit | Admin actions performed on this user |

**Quick actions (with audit log):**

- Suspend / unsuspend
- Soft-delete / restore
- Reset onboarding
- Force logout (invalidate refresh tokens)
- Send test notification to user
- Add internal note (visible to admins only)

---

## Engagement tiers (for segmentation & notifications)

Computed server-side daily (job) or on read with cached fields on `User`:

| Tier | Rule (example) | Typical use |
|------|----------------|-------------|
| `new` | Registered &lt; 7 days | Welcome push, onboarding nudge |
| `inactive` | Registered &gt; 7d, **never logged in again** after first session | Re-activation campaign |
| `dormant` | Last seen &gt; 30 days | “Seni özledik” + renewal reminder summary |
| `low` | Last 30d: 1–3 sessions | Tips, feature discovery |
| `medium` | Last 30d: 4–15 sessions | Standard renewal reminders |
| `high` | Last 30d: 16+ sessions or daily streak | Power-user features, referral (later) |

Tiers drive **notification audiences** — e.g. “all `dormant` users with ≥1 active subscription”.

---

## Dashboard (not minimal)

### Overview widgets

- **Total users** / new today / new this week
- **DAU / WAU / MAU**
- **Online now** (sessions active in last 5 min)
- **Never returned** count (registered, no second session)
- **Dormant** count (&gt; 30d inactive)
- Signups vs logins chart (7d / 30d)
- Subscriptions added per day
- Import success vs failure rate
- Open support tickets
- Notification delivery rate (push / email / SMS when live)
- AI usage: requests/day, provider split, error rate

### Live activity feed

Recent events stream: `user_logged_in`, `subscription_created`, `import_completed`, `ticket_opened`, etc.

### Alerts panel

- Spike in auth failures
- AI provider down / quota errors
- Import failure rate &gt; threshold
- pg-boss job backlog

---

## Notifications module

Central place for **all outbound channels**. Mobile MVP = push only; admin UI is built **channel-ready** from day one.

### Channels

| Channel | MVP mobile | Admin Phase | Provider (TBD) |
|---------|------------|-------------|----------------|
| **Push** | Yes (Expo) | 6b | Expo push |
| **Email** | No | 6c | Resend / SendGrid / Postmark |
| **SMS** | No | 6d | Twilio / local TR provider |

### Sub-sections

1. **Templates** — title/body, variables (`{{displayName}}`, `{{renewalDate}}`), per channel
2. **Campaigns** — one-off or scheduled broadcast to a **segment**
3. **Automations** (later) — e.g. “7 days inactive → send template X”
4. **Delivery log** — sent, delivered, failed, opened (email), per user
5. **User preferences** — respect opt-out / quiet hours (sync from mobile settings)

### Segmentation builder (notifications)

Combine rules:

- Engagement tier
- Last login before / after date
- Has active subscription
- Renewal in next N days
- Platform, locale
- Custom: user IDs CSV upload

**Example campaigns:**

- Never returned after signup → push + email (when email live)
- Dormant + has subscriptions → “Bu hafta ₺X ödeme var” summary
- High engagement → beta feature flag invite

---

## Data collection (mobile → API)

Admin is only as good as the data ingested. **Phase 5 prep** (before admin UI):

### Required server fields on `User`

```
createdAt          — registration (already exists)
lastLoginAt        — updated on successful login
lastSeenAt         — updated on authenticated API calls (throttled)
loginCount         — increment on login
engagementTier     — cached, refreshed by job
firstLoginAt       — first successful login after register
```

### `UserSession` (new)

```
id, userId, startedAt, endedAt, platform, appVersion, deviceModel, timezone
```

### `UserLoginEvent` (new)

```
id, userId, occurredAt, ipHash, platform, success (boolean), failureReason?
```

### `AnalyticsEvent` (new)

```
id, userId, sessionId, screen, event, properties (JSON), occurredAt
```

Mobile SDK (thin wrapper in `apps/mobile/lib/analytics.ts`):

- `trackScreen(screenName)` — on navigation focus
- `trackEvent(name, properties?)` — button taps, flows completed
- `sessionStart` / `sessionEnd` — app foreground/background
- Batch + flush to `POST /analytics/events` (authenticated)

**Privacy:** No PII in event properties; no document contents; align with [06-DO-NOT.md](./06-DO-NOT.md).

---

## Feature roadmap (revised)

### Phase 5 — instrumentation prep (no admin UI yet)

- Add `User` lifecycle fields + `UserSession`, `UserLoginEvent`, `AnalyticsEvent` tables
- Update auth: set `lastLoginAt`, `loginCount`, `firstLoginAt`
- Middleware: update `lastSeenAt` (max once per 15 min per user)
- Mobile: basic `trackScreen` + session hooks
- `POST /analytics/events` batch endpoint

### Phase 6a — Admin foundation

- `apps/admin` scaffold + auth
- **Dashboard** overview (users, DAU, signups, dormant count)
- **Users** list + detail + suspend / restore / onboarding reset
- **Audit log**
- Sidebar shell with placeholder sections for later modules

### Phase 6b — Engagement + support

- **Engagement** pages: sessions, screen views, login history
- Engagement tier display + manual segment export
- **Support**: tickets, import failures
- **Notifications**: push templates, campaigns, delivery log (push only)

### Phase 6c — Notifications expansion + AI config

- Email channel + templates
- Campaign segment builder (full rules UI)
- **AI & Settings**: LLM keys, models, default provider, fallbacks
- Dashboard: AI usage + notification analytics

### Phase 6d — SMS + automations

- SMS channel
- Drip automations (inactive → nudge sequence)
- Scheduled reports

### Phase 6e — later

- Feature flags UI
- Cohort retention charts
- Billing / Cansy Pro admin

---

## Data model additions

```prisma
enum UserRole { user admin support }
enum UserStatus { active suspended deleted }
enum EngagementTier { new inactive dormant low medium high }

model User {
  role                UserRole        @default(user)
  status              UserStatus      @default(active)
  onboardingCompletedAt DateTime?
  suspendedAt         DateTime?
  deletedAt           DateTime?
  // Lifecycle & engagement
  firstLoginAt        DateTime?
  lastLoginAt         DateTime?
  lastSeenAt          DateTime?
  loginCount          Int             @default(0)
  engagementTier      EngagementTier  @default(new)
  engagementTierAt    DateTime?       // last tier computation
}

model UserLoginEvent {
  id            String   @id @default(cuid())
  userId        String
  occurredAt    DateTime @default(now())
  success       Boolean
  failureReason String?
  platform      String?  // ios | android
  appVersion    String?
  ipHash        String?  // hashed, not raw IP
  user          User     @relation(...)
}

model UserSession {
  id         String    @id @default(cuid())
  userId     String
  startedAt  DateTime  @default(now())
  endedAt    DateTime?
  platform   String?
  appVersion String?
  deviceModel String?
  timezone   String?
  user       User      @relation(...)
  events     AnalyticsEvent[]
}

model AnalyticsEvent {
  id         String   @id @default(cuid())
  userId     String
  sessionId  String?
  screen     String?
  event      String   // screen_view | button_tap | flow_complete | ...
  properties Json?
  occurredAt DateTime @default(now())
  user       User     @relation(...)
  session    UserSession? @relation(...)
}

model NotificationTemplate {
  id, channel (push|email|sms), name, subject?, body, variables, createdAt, ...
}

model NotificationCampaign {
  id, templateId, segmentRules (Json), scheduledAt, sentAt, status, createdBy, ...
}

model NotificationDelivery {
  id, campaignId?, userId, channel, status, sentAt, deliveredAt, error?, ...
}

model SupportTicket { ... }
model SystemSetting { ... }
model AdminAuditLog { ... }
```

---

## API routes (admin prefix)

```
GET    /admin/dashboard/overview
GET    /admin/dashboard/live-activity

GET    /admin/users
GET    /admin/users/:id
GET    /admin/users/:id/sessions
GET    /admin/users/:id/logins
GET    /admin/users/:id/events
GET    /admin/users/:id/notifications
POST   /admin/users/:id/suspend
POST   /admin/users/:id/unsuspend
POST   /admin/users/:id/reset-onboarding
POST   /admin/users/:id/restore
DELETE /admin/users/:id                    # soft delete

GET    /admin/engagement/screens
GET    /admin/engagement/funnels
GET    /admin/segments                     # predefined + custom

GET    /admin/notifications/templates
POST   /admin/notifications/templates
GET    /admin/notifications/campaigns
POST   /admin/notifications/campaigns
POST   /admin/notifications/campaigns/:id/send
GET    /admin/notifications/deliveries

GET    /admin/support/tickets
PATCH  /admin/support/tickets/:id

GET    /admin/settings/ai
PATCH  /admin/settings/ai

GET    /admin/audit-log
```

User-facing (mobile):

```
POST   /analytics/events                   # batch ingest
POST   /support/tickets                    # user report issue
```

---

## Security rules

1. Admin routes only under `/admin/*`; role middleware on every route.
2. Analytics ingest: authenticated users only; rate-limited.
3. Notification sends: require `admin` or `support` with send permission.
4. LLM API keys encrypted at rest; masked in UI.
5. `ipHash` only — never store raw IP in analytics tables.
6. Audit log for all user state changes and notification campaigns.
7. Admin hosted on private URL; 2FA recommended before production ops.

---

## When to start

| Phase | Work |
|-------|------|
| **1–4** | No admin UI; focus mobile MVP |
| **5** | **Instrumentation** — login/lastSeen, analytics tables, mobile trackScreen |
| **6a** | Admin app + Dashboard + Users + audit |
| **6b** | Engagement views + push notifications + support |
| **6c** | Email + AI settings + segment builder |
| **6d** | SMS + automations |

**Do not build `apps/admin` before Phase 5 instrumentation is in place** — otherwise dashboards would be empty.

---

## Explicit non-goals

- Admin inside mobile app
- Separate Git repo (unless team splits later)
- Storing LLM keys in mobile or git
- Sending notifications without segment preview + audit
- Surveillance beyond product analytics (no contact list scraping, etc.)

---

## Success criteria

**Phase 5 prep**

1. Every login updates `lastLoginAt` and `loginCount`
2. `lastSeenAt` updates on API use
3. Mobile sends screen views to `/analytics/events`

**Phase 6a**

1. Admin sees user list with register date, last login, days inactive
2. Dashboard shows DAU, new signups, dormant users
3. Suspend / unsuspend / onboarding reset with audit trail

**Phase 6b**

1. User detail shows login history and session list
2. Admin sends push campaign to “dormant” segment
3. Delivery log shows per-user status

**Phase 6c**

1. LLM default provider changeable without redeploy
2. Email campaign to “never returned” segment works
