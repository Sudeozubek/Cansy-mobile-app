# 03 — Design System

> **Visual source of truth: v4 — Premium Soft Glass**  
> Full spec: [design/VISUAL_DESIGN_v4.md](../design/VISUAL_DESIGN_v4.md)  
> Tokens: [design/theme.ts](../design/theme.ts)  
> Mockups: [design/mockups/](../design/mockups/)

**Agents MUST follow this document.** Do not invent colors, layouts, or visual patterns outside this spec.

---

## Brand Feel

**Communicate:** calm control over recurring spending

**Cansy is:** modern, smart, calm, premium, friendly, financially aware, trustworthy

**Cansy is NOT:** corporate banking, generic SaaS, AI startup, crypto, neon futuristic, childish budgeting, wellness app

---

## Colors

### Brand (establish identity)
| Token | Hex | Use |
|-------|-----|-----|
| `indigo` | `#4F46E5` | Primary CTA, active states, brand |
| `indigo-light` | `#6366F1` | Hover |
| `lavender` | `#A5B4FC` | Secondary accent |
| `lavender-soft` | `#C7D2FE` | Soft highlights |
| `cyan-whisper` | `#67E8F9` | Atmospheric bg only — never dominant |

### Semantic (meaning only)
| Token | Hex | Use |
|-------|-----|-----|
| `success` | `#22C55E` | Confirmed savings |
| `warning` | `#F59E0B` | Upcoming renewal |
| `danger` | `#F04444` | Cancel CTA, ≤3 day urgency |

### Light mode neutrals
| Token | Hex |
|-------|-----|
| `bg` | `#F7F8FC` |
| `surface` (glass) | `rgba(255,255,255,0.72)` |
| `surface-solid` | `#FFFFFF` |
| `ink` | `#111827` |
| `ink-navy` | `#172554` |
| `ink-secondary` | `#6B7280` |
| `border` | `rgba(99,102,241,0.08)` |

### Dark mode
| Token | Hex |
|-------|-----|
| `bg` | `#0C1222` |
| `surface` (glass) | `rgba(26,35,64,0.65)` |
| `ink` | `#F3F4F6` |
| `indigo` | `#818CF8` |

**Rule:** Indigo = identity. Other colors = meaning. No rainbow UI.

### FORBIDDEN colors
- Electric blue `#1557FF` or similar saturated SaaS blue
- Forest green / sage wellness palette (v1)
- Coral/peach wellness palette (v1)
- Pure white `#FFFFFF` as full-page bg (use `#F7F8FC`)
- Pure black `#000000` in dark mode
- Neon blue, glowing effects

---

## Light Mode — Premium Soft Glass

### Atmospheric background
Subtle blurred color fields (almost imperceptible):
- Top-right: indigo 4% opacity, blur 120px
- Bottom-left: lavender 3%, blur 100px
- Center: cyan 2%, blur 80px

Implement as 2–3 absolutely positioned `View` components behind content.

### Glass surface recipe
```typescript
// Use expo-blur BlurView + these styles from design/theme.ts
backgroundColor: 'rgba(255,255,255,0.72)'
borderWidth: 1
borderColor: 'rgba(255,255,255,0.6)'
borderRadius: 18
// shadow: rgba(79,70,229,0.06)
```

### Where to use glass
- Dashboard summary cards (score, weekly total, savings)
- Floating tab bar
- Bottom sheets (cancel flow)
- Modal overlays

### Where NOT to use glass
- List rows (use dividers)
- Form inputs (solid white)
- Settings rows
- Plain text sections

---

## Typography

| Style | Size | Weight | Use |
|-------|------|--------|-----|
| Display | 38px | 600 | Monthly spend hero |
| H1 | 24px | 600 | Screen titles |
| H2 | 18px | 500 | Sections |
| Body | 15px | 400 | Default |
| Caption | 13px | 400 | Meta |
| Label | 11px | 500 | UPPERCASE labels |

**Rules:**
- Hierarchy through size + spacing, not excessive bold
- Hero numbers: `ink-navy`, weight 600 (not 800)
- Prices: tabular nums
- Font: Inter / SF Pro

---

## Card Hierarchy

| Level | Treatment | Example |
|-------|-----------|---------|
| L0 Open | No container | Greeting, hero ₺ amount |
| L1 Quiet | Divider only | Subscription list rows |
| L2 Glass | Translucent surface | Score, weekly summary |
| L3 Tinted | Soft color field | Attention strip, success |

**Do NOT wrap everything in cards.**

---

## Components

### PrimaryButton
Indigo fill, white text, 50px height, radius 14px, press scale 0.98.

### DangerButton
Danger fill — **only** for "Aboneliği İptal Et" and destructive confirms.

### GlassCard
Reusable wrapper using BlurView + glass tokens from `design/theme.ts`.

### AtmosphereBackground
Reusable component for indigo/lavender/cyan blobs.

### SubscriptionRow
Logo 44px, open layout, divider, countdown badge, Cansy Score pill.

### CountdownBadge
- ≤3 days: danger-soft
- 4–7 days: warning-soft
- 8+ days: text only, no badge

### CansyScorePill
İyi (success) / İncele (warning) / Dikkat (danger) — always with text label.

### AIBanner
**Import screens only.** Lavender-soft 15% tint. Text: "Bilgileri kaydetmeden önce incele." No sparkle icons.

### FloatingTabBar
Glass pill, blur 24px, center + indigo circle with lavender ring.

---

## Dashboard Layout (do not change IA)

Visual narrative top to bottom:
1. Greeting (L0)
2. Hero monthly spend + annual + period change (L0)
3. Cansy Score compact glass card (L2)
4. Attention strip if needed (L3, amber tint)
5. "Bu hafta" glass summary + timeline renewals (L2 + L1 rows)
6. Savings: confirmed (glass+green) + potential (muted) (L2 + L0)
7. Recent activity (L1)

Optional: single sparkline (indigo stroke, no fill) — only with real data.

---

## Dark Mode

- Intentionally designed — not inverted light
- Theme picker in Settings: Sistem · Açık · Koyu
- Respect system appearance by default
- Use dark tokens from `design/theme.ts`
- No neon, no glow, no pure black

---

## Motion

| Event | Spec |
|-------|------|
| Button press | scale 0.98 |
| Tab switch | crossfade 200ms |
| Score arc | draw 700ms ease-out |
| Savings update | count-up 500ms |
| Cancel success | slide-in 300ms spring |
| Glass press | scale 0.99 |

No confetti. No bounce. Calm premium.

---

## AI Visual Language

AI indicators **only** on: PDF import, image import, import review, insights.

No AI badges elsewhere. No robots. No sparkles. No holographic effects.

---

## Implementation Checklist for Agents

- [ ] Import colors from `design/theme.ts` — zero hardcoded hex in components
- [ ] Create `GlassCard`, `AtmosphereBackground`, `PrimaryButton`, `DangerButton` first
- [ ] All UI strings in i18n files (Turkish default)
- [ ] Reference mockups in `design/mockups/v4-*.png` before building each screen
- [ ] Confirmed vs potential savings visually distinct
- [ ] Cancel button uses danger color only on detail + sheet
- [ ] Provider logos prominent in subscription rows
