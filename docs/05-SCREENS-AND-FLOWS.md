# 05 — Screens & Flows

> Screen inventory, navigation, and critical user flows.  
> **Do not change this IA** without explicit product approval.

---

## Navigation

```
Tabs (floating glass tab bar)
├── Ana Sayfa      → Home stack
├── Abonelikler    → Subscriptions stack
├── +              → Add modal/stack
├── Tasarruf       → Savings
└── Ayarlar        → Settings stack
```

Pre-auth stack: Splash → Onboarding → Auth

---

## Screen Inventory

| # | Screen | Route (suggested) | Tab |
|---|--------|-------------------|-----|
| 1 | Splash | `/` | — |
| 2 | Onboarding | `/onboarding` | — |
| 3 | Auth | `/auth` | — |
| 4 | Home Dashboard | `/(tabs)/home` | Ana Sayfa |
| 5 | Subscription List | `/(tabs)/subscriptions` | Abonelikler |
| 6 | Subscription Detail | `/subscriptions/[id]` | Abonelikler |
| 7 | Add Entry | `/(tabs)/add` or modal | + |
| 8 | Provider Picker | `/add/provider` | + |
| 9 | Plan Picker | `/add/plan` | + |
| 10 | Import Center | `/import` | + |
| 11 | PDF Import | `/import/pdf` | + |
| 12 | Image Import | `/import/image` | + |
| 13 | Import Review | `/import/review` | + |
| 14 | Renewals | `/renewals` | Ana Sayfa |
| 15 | Savings | `/(tabs)/savings` | Tasarruf |
| 16 | Cansy Score | `/score` | Ana Sayfa |
| 17 | Notifications | `/settings/notifications` | Ayarlar |
| 18 | Settings | `/(tabs)/settings` | Ayarlar |
| 19 | Profile | `/settings/profile` | Ayarlar |

Mockup reference: `design/mockups/v4-*.png` — **always match v4 indigo soft-glass** (see [03-DESIGN.md](./03-DESIGN.md)). Key screens: `v4-01` dashboard, `v4-02` auth, `v4-03` subscriptions list/detail.

---

## Flow: Manual Add Subscription

```
+ tab → Add Entry
  → "Katalogdan bul"
    → Provider Picker (search + categories)
      → Plan Picker (select plan, confirm price, renewal date)
        → Save → Subscription Detail
```

Target: < 30 seconds for known provider.

---

## Flow: Import (PDF)

```
+ tab → Add Entry → "Belge veya görüntü yükle"
  → Import Center
    → PDF Import (upload)
      → Processing (progress)
        → Import Review (candidates + AI banner)
          → User selects + edits
            → Confirm → Subscriptions created
```

Raw file deleted after processing.

---

## Flow: Import (Image)

```
Import Center → Image Import (camera/gallery)
  → Preview → Analiz et
    → Import Review → Confirm
```

---

## Flow: Cancellation (critical)

```
Subscription Detail
  → Tap "Aboneliği İptal Et" (danger button)
    → Bottom sheet (glass):
        - Shows: service, plan, price, renewal date
        - "Web sitesine yönlendirileceksin" (or App Store / Play)
        - "İptal sayfasına git" (danger)
        - "Vazgeç" (ghost)
    → App opens cancellation URL / deep link / instructions
    → User returns
    → Modal: "İptal ettin mi?"
        - "Evet, iptal ettim" → mark cancelled, create SavingsEvent, update dashboard
        - "Henüz değil"
        - "Aboneliği tut"
    → Success: subtle savings update (no confetti)
```

**Never** auto-mark as cancelled. **Never** claim success without user confirm.

---

## Flow: Renewal Reminder

```
pg-boss job (backend) → schedules notification
  → Push: "Spotify 3 gün sonra ₺99 için yenilenecek."
    → Tap → Subscription Detail → Cancel CTA available
```

Backend stores canonical renewal datetime + user timezone.

---

## Flow: Dashboard Data

Dashboard API returns:
```typescript
{
  monthlySpend: number;
  annualizedSpend: number;
  periodChange: number;        // vs previous month
  cansScore: number;
  attentionCount: number;      // subscriptions needing review
  upcomingThisWeek: { total: number; items: RenewalItem[] };
  confirmedSavings: number;
  potentialSavings: number;
  recentActivity: ActivityItem[];
}
```

Mobile renders per design spec narrative — not equal KPI cards.

---

## Subscription Detail — Required Fields

Display:
- Provider logo (large)
- Plan name
- Price + billing cycle
- Countdown to renewal
- Cansy Score + one-line explanation
- Renewal date, start date, cycle, source
- Notes (editable)

Do NOT display:
- Payment method / card number
- Usage statistics
- Thumbs up/down engagement

---

## Settings — Appearance

```
Görünüm
  ○ Sistem (default)
  ○ Açık
  ○ Koyu
```

Persist `themePreference` on user profile.

---

## Empty States

| Screen | Message | CTA |
|--------|---------|-----|
| Subscription List | "Henüz abonelik yok" | "Abonelik ekle" |
| Savings | "Henüz tasarruf yok" | "Aboneliklerini incele" |
| Renewals | "Yaklaşan yenileme yok" | — |
| Import Review | "Aday bulunamadı" | "Manuel ekle" |

Keep empty states calm — no illustrations required in MVP.
