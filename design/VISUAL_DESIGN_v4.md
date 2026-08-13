# Cansy — Visual Design System v4 (Final Refinement)

> **Scope:** Visual language only. Product structure, navigation, IA unchanged.  
> **Goal:** Premium soft-glass consumer product — distinctive, not generic SaaS.

---

## 1. Color System

### Brand

| Token | Hex | Role |
|-------|-----|------|
| `indigo` | `#4F46E5` | Primary brand, CTAs, active states |
| `indigo-light` | `#6366F1` | Hover, secondary brand |
| `lavender` | `#A5B4FC` | Secondary accent, decorative fields |
| `lavender-soft` | `#C7D2FE` | Soft highlights, inner glow |
| `cyan-whisper` | `#67E8F9` | Atmospheric accent only — never dominant |

### Semantic

| Token | Hex | Role |
|-------|-----|------|
| `success` | `#22C55E` | Confirmed savings, positive |
| `warning` | `#F59E0B` | Upcoming renewal, attention |
| `danger` | `#F04444` | Cancel, urgent ≤3 days |

### Neutrals (Light)

| Token | Hex | Role |
|-------|-----|------|
| `bg` | `#F7F8FC` | Warm-cool off-white base |
| `bg-atmosphere` | blurred indigo/lavender/cyan fields | See §2 |
| `surface` | `rgba(255,255,255,0.72)` | Glass cards |
| `surface-solid` | `#FFFFFF` | Opaque when needed |
| `border-glass` | `rgba(255,255,255,0.6)` | Glass edge highlight |
| `border` | `rgba(99,102,241,0.08)` | Soft indigo-tinted border |
| `ink` | `#111827` | Primary text |
| `ink-navy` | `#172554` | Headlines, hero numbers |
| `ink-secondary` | `#6B7280` | Body secondary |
| `ink-tertiary` | `#9CA3AF` | Captions |

### Neutrals (Dark)

| Token | Hex | Role |
|-------|-----|------|
| `bg` | `#0C1222` | Deep navy (not pure black) |
| `surface` | `rgba(26,35,64,0.65)` | Translucent navy glass |
| `surface-raised` | `rgba(36,48,82,0.75)` | Elevated glass |
| `border-glass` | `rgba(165,180,252,0.12)` | Lavender glass edge |
| `ink` | `#F3F4F6` | Primary |
| `ink-secondary` | `#9CA3AF` | Secondary |
| `indigo` | `#818CF8` | Brand (muted, not neon) |

**Rule:** Indigo establishes identity. Other colors = meaning only. No rainbow.

---

## 2. Light Mode — Premium Soft Glass

### Atmospheric background
Extremely subtle blurred color fields behind content:
- Top-right: `indigo` at 4% opacity, blur 120px
- Bottom-left: `lavender` at 3% opacity, blur 100px
- Center: `cyan-whisper` at 2% opacity, blur 80px

Almost imperceptible. Creates depth without "gradient dashboard" feel.

### Glass surface recipe
```css
background: rgba(255, 255, 255, 0.72);
backdrop-filter: blur(20px);
border: 1px solid rgba(255, 255, 255, 0.6);
box-shadow: 0 2px 16px rgba(79, 70, 229, 0.06);
/* optional inner highlight: */
box-shadow inset: 0 1px 0 rgba(255, 255, 255, 0.8);
```

### Where to use glass
- Dashboard summary surfaces (score, savings, weekly total)
- Floating tab bar
- Bottom sheets (cancel flow)
- Modal overlays

### Where NOT to use glass
- Every list row
- Form inputs (use solid white)
- Settings rows
- Text-only sections

---

## 3. Glassmorphism Rules

| Do | Don't |
|----|-------|
| Selective on hero surfaces | Frost every component |
| Subtle blur 16–24px | Heavy 40px+ blur |
| Thin luminous border | Thick borders |
| Soft indigo-tinted shadow | Large drop shadows |
| Layer 2–3 depth levels | Everything floating |
| Inner highlight on top edge | Neon glow |

---

## 4. Dashboard Visual Language

### Hero metric (monthly spend)
- Display size, `ink-navy`, editorial weight (not ultra-bold)
- Sits on open background OR minimal glass strip — not heavy card
- Subtitle: annual + period change in `ink-secondary`

### Cansy Score
- Compact glass pill or small arc
- Indigo-lavender arc stroke
- Label "İyi" — personal signal, not game badge

### Attention strip
- Soft `warning-soft` tint `rgba(245,158,11,0.08)` — not alarming red
- Single line copy

### Upcoming renewals
- Timeline with indigo dots + connecting line (lightweight)
- Time-sensitive: amber caption for ≤7 days
- Open rows with provider logos — no card per item

### Savings row
- Confirmed: glass surface with `success` at 8% tint
- Potential: no glass, muted text only

### Optional lightweight chart
- Single sparkline for monthly trend — indigo stroke, no fill gradient
- Only if data exists; never decorative

---

## 5. Typography

**UI:** Inter or SF Pro — highly legible  
**Hero numbers:** Slightly editorial — tighter tracking, `ink-navy`, weight 600 not 800

| Style | Size | Weight | Notes |
|-------|------|--------|-------|
| Display | 38px | 600 | Monthly spend — calm not shouting |
| H1 | 24px | 600 | Screen titles |
| H2 | 18px | 500 | Sections |
| Body | 15px | 400 | Default |
| Caption | 13px | 400 | Meta |
| Label | 11px | 500 | UPPERCASE tracking 0.08em |

Hierarchy through size + spacing + contrast — not everything bold.

---

## 6. Card Hierarchy

| Level | Treatment | Example |
|-------|-----------|---------|
| L0 — Open | No container | Greeting, section labels |
| L1 — Quiet | Divider only | Subscription list rows |
| L2 — Glass | Translucent surface | Score, savings, weekly summary |
| L3 — Tinted | Soft color field | Attention strip, success state |

Do not wrap L0 content in cards.

---

## 7. Component Specs

### Primary Button
- `indigo` fill, white text, radius 14px, 50px height
- Press: scale 0.98, darken to `#4338CA`
- Subtle inner highlight top edge

### Danger Button
- `danger` fill — cancel only
- Same tactile press

### Glass Tab Bar
- `rgba(255,255,255,0.8)` + blur 24px
- Shadow: `0 4px 24px rgba(79,70,229,0.08)`
- Center `+`: indigo circle with soft lavender ring

### Subscription Row
- Logo 44px, open layout, divider
- Countdown: amber soft badge if ≤7d, danger soft if ≤3d

### AI Banner (import only)
- `lavender-soft` at 15% tint, no sparkle icon — text only
- "Bilgileri kaydetmeden önce incele."

---

## 8. Motion

| Event | Motion |
|-------|--------|
| Countdown tick | Opacity pulse 1s, subtle |
| Savings update | Number count-up 500ms ease-out |
| Score arc | Stroke draw 700ms ease-out |
| Glass card press | Scale 0.99 + brightness +2% |
| Cancel success | Savings card slide-in 300ms spring |
| Tab switch | Crossfade 200ms |

No confetti. No bounce. Calm premium.

---

## 9. Dark Mode

- Deep navy `#0C1222` base
- Ambient: indigo/lavender blurred fields at 6% opacity
- Glass: `rgba(26,35,64,0.65)` + blur 20px
- Typography: `#F3F4F6` primary, never pure white
- Indigo accent: `#818CF8` — muted, luxurious
- Emerald/amber/red: semantic only
- No neon, no glow, no pure black

Theme picker: Sistem · Açık · Koyu

---

## 10. Brand Character

**Is:** modern, smart, calm, premium, friendly, financially aware, trustworthy  
**Is NOT:** corporate banking, generic SaaS, AI startup, crypto, neon futuristic, childish

No AI sparkles. No robots. No holographic effects.

---

## 11. Mockup Files (v4)

- `v4-01-atmosphere-dashboard.png`
- `v4-02-brand-auth.png`
- `v4-03-subscriptions.png`
- `v4-04-savings-score.png`
- `v4-05-cancel-glass.png`
- `v4-06-dark-atmosphere.png`
