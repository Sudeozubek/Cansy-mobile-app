# 06 — DO NOT

> Hard constraints. If you are about to do any of these, **stop** and re-read the docs.

---

## Product — NEVER

- [ ] Require bank account, open banking, or email OAuth
- [ ] Require Spotify/Netflix/provider OAuth
- [ ] Claim a subscription was cancelled automatically
- [ ] Claim usage frequency without real usage data
- [ ] Show "you haven't used HBO Max" or similar without data
- [ ] Auto-add all PDF charges as subscriptions without user confirmation
- [ ] Let AI output write directly to the database
- [ ] Process payments or act as payment intermediary
- [ ] Build marketplace, microservices, Kubernetes for MVP
- [ ] Add features outside P0 scope without approval
- [ ] Display payment method (Visa •••• 4242) in UI
- [ ] Add thumbs up/down engagement on subscriptions
- [ ] Confuse confirmed savings with potential savings

---

## Design — NEVER

- [ ] Use electric/saturated blue (`#1557FF` or similar generic SaaS blue)
- [ ] Use forest green + coral wellness palette (v1)
- [ ] Use pure white `#FFFFFF` as full-page background
- [ ] Use pure black `#000000` in dark mode
- [ ] Use neon blue, glowing effects, holographic UI
- [ ] Put AI sparkles, robots, or "AI" badges on non-import screens
- [ ] Wrap every element in identical rounded cards
- [ ] Apply glassmorphism to every component
- [ ] Use heavy drop shadows or thick borders
- [ ] Use gradients (including text gradients)
- [ ] Make the entire UI rainbow-colored
- [ ] Use confetti or playful gamification on cancel success
- [ ] Hardcode colors in components (use `design/theme.ts`)
- [ ] Hardcode Turkish strings in reusable components
- [ ] Change screen hierarchy or navigation without approval
- [ ] Add decorative charts without real data
- [ ] Make Cansy Score look like a game badge
- [ ] Use red for non-destructive actions
- [ ] Deviate from mockups in `design/mockups/v4-*.png` without approval

---

## Architecture — NEVER

- [ ] Use FastAPI or Python for backend
- [ ] Use two backend languages
- [ ] Introduce Redis without measured requirement
- [ ] Scatter direct OpenAI calls (use AIProvider abstraction)
- [ ] Hardcode provider/cancellation data in UI components
- [ ] Schedule notifications based only on device clock
- [ ] Store API keys in mobile app
- [ ] Commit `.env` files
- [ ] Log bank statements, screenshots, tokens, credentials
- [ ] Skip Prisma migrations
- [ ] Skip input validation on API endpoints
- [ ] Skip user ownership checks on resources

---

## Code — NEVER

- [ ] Use `any` type
- [ ] Disable TypeScript strict mode
- [ ] Calculate money, dates, score, or savings with AI
- [ ] Skip tests for financial/date/score logic
- [ ] Use real AI output in automated tests
- [ ] Add dependencies without clear justification
- [ ] Create oversized files mixing unrelated responsibilities
- [ ] Push to remote or commit without user request
- [ ] Force push to main/master
- [ ] Update git config

---

## Copy — NEVER

- [ ] Use corporate jargon
- [ ] Use exaggerated AI claims ("Powered by advanced AI!")
- [ ] Use English as default UI language (Turkish is primary)
- [ ] Use alarming language for renewals (calm, not panic)
- [ ] Say "Congratulations!" for savings (restrained tone)

---

## When in doubt

1. Read [AGENTS.md](../AGENTS.md)
2. Check [03-DESIGN.md](03-DESIGN.md) and mockups
3. Check [01-PRODUCT.md](01-PRODUCT.md) for scope
4. Choose the simpler, more restrained option
5. Ask the user rather than inventing features
