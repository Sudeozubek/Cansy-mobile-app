# 08 — Oturum İlerlemesi

> **Amaç:** Bir sonraki çalışmada nerede kaldığımızı hızlıca görmek.  
> **Son güncelleme:** 13 Ağustos 2026

---

## Genel durum

**Faz:** Phase 2–3 arası (katalog, liste, iptal, tasarruf, dashboard polish)  
**MVP hedefi:** [docs/01-PRODUCT.md](01-PRODUCT.md) · **Tasarım referansı:** `design/mockups/v4-*.png`

---

## Bu oturumda tamamlananlar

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

- **Logo görünümü:** Son faviconV2 + `fill` düzeltmesi yapıldı; simülatörde tüm markalar tekrar kontrol edilmeli
- **DB:** Yeni migration'lar deploy edildiyse doğrula; değilse:
  ```bash
  npm run db:migrate:deploy -w @cansy/api
  npm run db:seed
  ```
- **Yenilemeler ekranı** (`app/renewals.tsx`): logo eklendi ama mockup v4-03 timeline + tarih sütunu yok
- **Abonelik detay** (`subscriptions/[id].tsx`): hero logo eklendi; mockup’taki büyük hero + skor kartı layout’u eksik
- **Abonelikler listesi:** mockup’taki filtre pill’leri, “3 gün sonra yenileniyor” badge, Cansy Score badge henüz tam değil
- **Katalog önerileri:** API `pending` kaydediyor; admin onayı Phase 6

---

## Sonraki oturum için önerilen işler

### Öncelik 1 — UI mockup’a yaklaştırma (Phase 2 polish)
- [ ] Abonelikler listesi → `v4-03-subscriptions.png` (filtreler, badge’ler, satır düzeni)
- [ ] Yenilemeler ekranı → timeline + tarih + özet kartı (“Bu hafta özeti”)
- [ ] Abonelik detay → hero logo + skor + bilgi tablosu mockup’a yakın
- [ ] Logo QA: tüm katalog markalarında görsel kontrol

### Öncelik 2 — Phase 3 / MVP çekirdek
- [ ] Push hatırlatmalar (pg-boss job + expo-notifications)
- [ ] İptal router sonrası tasarruf onayı UX polish
- [ ] Keşfet / profil sekmeleri (MVP kapsamına göre)

### Öncelik 3 — Phase 4
- [ ] PDF/görsel import → AI extract → **kullanıcı onay** → kayıt akışı
- [ ] Import review ekranı

### Bilinçli olarak ertelenen
- Web admin (`apps/admin`) — Phase 6, MVP bitmeden başlama
- Banka/e-posta OAuth — ürün prensibi gereği yok

---

## Önemli dosyalar (son değişiklikler)

| Alan | Dosya |
|------|--------|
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

- Git commit bu oturumda **istenmedi**; değişiklikler working tree’de.
- Tasarım: v4 indigo soft-glass — `design/theme.ts` token’ları, renk hardcode etme.
- Grafik ve tasarruf rakamları **deterministik kod**; AI sadece extract için (Phase 4).
