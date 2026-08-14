# 08 — Oturum İlerlemesi

> **Amaç:** Bir sonraki çalışmada nerede kaldığımızı hızlıca görmek.  
> **Son güncelleme:** 14 Ağustos 2026

---

## Genel durum

**Faz:** Phase 3 devam — push hatırlatmalar (UI + testler) tamamlandı  
**MVP hedefi:** [docs/01-PRODUCT.md](01-PRODUCT.md) · **Tasarım referansı:** `design/mockups/v4-*.png`

---

## Bu oturumda tamamlananlar

### Phase 3 — Push hatırlatmalar
- **Abonelik detayı:** `SubscriptionReminderCard` — toggle + gün seçici (1/3/7/14), açılınca push izni + token sync
- **Paylaşılan bileşen:** `ReminderDayChips` — ayarlar + abonelik detayında ortak kullanım
- **Hook:** `use-subscription-reminder.ts` — GET/PATCH `/subscriptions/:id/reminder`
- **Testler:**
  - `packages/validation/src/reminders.test.ts` (6 test)
  - `apps/api/src/modules/reminders/reminder.service.test.ts` (4 test — schedule, push send)
  - `apps/api/src/app.test.ts` — reminder route auth + validation (12 test toplam)

### Phase 2 UI polish (önceki oturum)
- **Abonelikler listesi:** L1 quiet satırlar (divider), urgency badge (≤7g amber / ≤3g danger), Cansy Score badge, aktif/iptal bölümleri, tek `GlassCard` konteyner
- **Yenilemeler:** “Bu hafta özeti” kartı, timeline + tarih sütunu (`14 Ağu`), tek liste kartı
- **Abonelik detay:** Hero logo (88px) + countdown badge + `CansyScoreRing` kartı + bilgi tablosu
- **Domain:** `formatShortDate`, `filterRenewalsWithinDays`, `sumAmounts` + testler
- **Bileşen:** `RenewalCountdownBadge` — tüm ekranlarda tutarlı countdown gösterimi

### Önceki oturum (13 Ağustos)

### İptal akışı
- `CancellationSheet` → `Modal` yerine absolute overlay (Safari çakışması / donma)
- Tarayıcı açılmadan önce `waitForUiSettle()` + `openExternalUrl` sadeleştirmesi
- İptal sonrası dönüş ve onay sheet akışı stabil

### Tasarruf motoru
- Onaylanan tasarruf: yıllıklaştırma hatası giderildi → **tek fatura dönemi** tutarı
- Migration: `20260813221000_fix_confirmed_savings_period`
- Dashboard tasarruf toplamı `aggregate` ile tüm kayıtlardan

### Provider katalog
- Katalog: çoklu plan, Türkiye TRY fiyatları (`apps/api/prisma/catalog.ts`)
- Seed: progress log + env yükleme (~1 dk Supabase seed)
- **Kataloga öner:** `ProviderCatalogSuggestion` modeli, `POST /providers/suggestions`, detay ekranında buton (manuel/PDF/görsel abonelikler)
- Migration: `20260813224500_catalog_suggestions`

### Ekleme akışı UX
- Plan seçici: başlangıç + yenileme tarihi, scroll, kalem ikonları, ipucu metni
- Sağlayıcı listesi: scroll düzeltmesi, kalem ikonu

### Anasayfa (dashboard) — mockup v4-01
- **Bu hafta:** tek `GlassCard`, timeline, logo tile, yenileme metni, tutar, chevron
- **Tasarruf satırı:** birleşik kart, yeşil gradient, tik, dikey ayırıcı, yeşil/siyah metin (`SavingsSummaryCard`)
- **Aylık harcama grafiği:** son 6 ay gerçek veri (`computeMonthlySpendHistory`), indigo area chart (`MonthlySpendChart`)
- `periodChange` artık geçen aya göre hesaplanıyor

### Logolar (`ProviderLogo`)
- Tek bileşen: tüm ekranlarda aynı kaynak (`packages/config/src/provider-brands.ts`)
- İki mod: `fill` (tam kare app ikonu) · `mark` (Netflix/Spotify gibi işaret + zemin)
- Clearbit kaldırıldı → Google **faviconV2** (256px) + Exxen için doğrudan `favicon.ico`
- Sorunlu markalar için `cover` ile kenar boşluğu giderildi (ChatGPT, Disney+, Canva, iCloud+, Exxen)

### API / tipler
- `RenewalItem`: `providerSlug`, `providerLogoUrl`
- `DashboardResponse`: `monthlySpendHistory`
- `ScoreSubscriptionItem`: `providerSlug`

---

## Kısmen tamam / doğrulama gereken

- **Logo görünümü:** Simülatörde tüm katalog markalarında görsel QA
- **DB:** Migration deploy + seed doğrulama (gerekirse):
  ```bash
  npm run db:migrate:deploy -w @cansy/api
  npm run db:seed
  ```
- **Katalog önerileri:** API `pending` kaydediyor; admin onayı Phase 6

---

## Sonraki oturum için önerilen işler

### Öncelik 1 — Phase 3 / MVP çekirdek
- [x] Push hatırlatmalar — ayarlar UI (vardı) + abonelik detay toggle + API/service testleri
- [ ] İptal router sonrası tasarruf onayı UX polish
- [ ] Keşfet / profil sekmeleri (MVP kapsamına göre)

### Öncelik 2 — Phase 4
- [ ] PDF/görsel import → AI extract → **kullanıcı onay** → kayıt akışı polish
- [ ] Import review ekranı

### Bilinçli olarak ertelenen
- Web admin (`apps/admin`) — Phase 6, MVP bitmeden başlama
- Banka/e-posta OAuth — ürün prensibi gereği yok

---

## Önemli dosyalar (son değişiklikler)

| Alan | Dosya |
|------|--------|
| Abonelik hatırlatma kartı | `apps/mobile/components/SubscriptionReminderCard.tsx` |
| Hatırlatma gün seçici | `apps/mobile/components/ReminderDayChips.tsx` |
| Hatırlatma hook | `apps/mobile/lib/hooks/use-subscription-reminder.ts` |
| Reminder service test | `apps/api/src/modules/reminders/reminder.service.test.ts` |
| Countdown badge | `apps/mobile/components/RenewalCountdownBadge.tsx` |
| Tarih / hafta hesabı | `packages/domain/src/dates.ts` |
| Abonelik satırı | `apps/mobile/components/SubscriptionCard.tsx` |
| Abonelikler listesi | `apps/mobile/app/(tabs)/subscriptions/index.tsx` |
| Yenilemeler | `apps/mobile/app/renewals.tsx` |
| Abonelik detay | `apps/mobile/app/(tabs)/subscriptions/[id].tsx` |
| Marka logoları (tek kaynak) | `packages/config/src/provider-brands.ts` |
| Logo bileşeni | `apps/mobile/components/ProviderLogo.tsx` |
| Anasayfa | `apps/mobile/app/(tabs)/home.tsx` |
| Tasarruf kartı | `apps/mobile/components/SavingsSummaryCard.tsx` |
| Harcama grafiği | `apps/mobile/components/MonthlySpendChart.tsx` |
| Aylık harcama hesabı | `packages/domain/src/spending-history.ts` |
| Dashboard API | `apps/api/src/modules/dashboard/dashboard.service.ts` |
| Katalog seed | `apps/api/prisma/catalog.ts` |
| İptal sheet | `apps/mobile/components/CancellationSheet.tsx` |

---

## Çalıştırma (hatırlatma)

```bash
npm run db:migrate:deploy -w @cansy/api   # migration varsa
npm run db:seed                            # katalog + fiyatlar
npm run dev:api
npm run dev:mobile:clear                   # localhost + cache temiz
```

---

## Notlar

- Tasarım: v4 indigo soft-glass — `design/theme.ts` token'ları, renk hardcode etme.
- Grafik ve tasarruf rakamları **deterministik kod**; AI sadece extract için (Phase 4).
