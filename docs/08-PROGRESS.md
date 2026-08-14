# 08 — Oturum İlerlemesi

> **Amaç:** Bir sonraki çalışmada nerede kaldığımızı hızlıca görmek.  
> **Son güncelleme:** 14 Ağustos 2026 (akşam)

---

## Genel durum

**Faz:** Phase 4 devam — import + AI extract; Phase 5 başlangıcı — tasarruf insights  
**MVP hedefi:** [docs/01-PRODUCT.md](01-PRODUCT.md) · **Tasarım referansı:** `design/mockups/v4-*.png`

**AI stratejisi (üç hat, kısmen uygulandı):**

| Hat | Rol | Durum |
|-----|-----|--------|
| Import | AI extract → validate → kullanıcı onay → kayıt | Kısmen (pipeline + router) |
| Para | Skor, tasarruf, grafik = %100 deterministik | Tamam |
| Insights | Hesaplanmış rakamları AI Türkçe özetler | API + mobil UI + aylık cache |

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, Phase 4 devam)

### Import review — alan düzenleme (full stack)
- **API:** `POST /import/:id/confirm` artık `selections[]` alıyor — `candidateId` + isteğe bağlı `amount`, `billingCycle`, `nextRenewalDate`
- **Validation:** `confirmImportSelectionSchema` + testler
- **Mobil:** `ImportReviewCandidateCard` — seçili adayda tutar, döngü chip’leri, yenileme tarihi; AI banner + ipucu kartı
- **UX:** Kaydetmeden önce düzenle; doğrulama (tutar, tarih formatı)

### Potansiyel tasarruf — iptal akışı
- **İptal açılınca:** abonelik `pending_cancel`, `projected_cancel` `SavingsEvent` oluşturulur
- **Onay iptal:** `projected_cancel` silinir → `confirmed_cancel` kaydı (mevcut)
- **İptal etmedim / tut:** `projected_cancel` silinir, durum `active`
- **Mobil:** iptal açılışında dashboard invalidate (potansiyel kart güncellenir)

### Küçük düzeltmeler
- Tab layout `sceneContainerStyle` → `sceneStyle` (typecheck)
- `use-hide-tab-bar` navigation tipi

---

## Bu oturumda tamamlananlar (14 Ağustos — akşam)

### AI altyapısı — Gemini + router
- **`packages/ai`:** `GeminiProvider`, zincir sırası **Gemini → OpenAI → NVIDIA**
- **Görüntü/PDF görevleri:** `VISION_PROVIDER_CHAIN` — NVIDIA atlanır (multimodal değil)
- **Model:** `gemini-3.1-flash-lite` (eski `gemini-2.0-flash` yeni hesaplarda 404 veriyordu)
- **Timeout:** `fetchWithTimeout` — AI isteklerinde 30–45 sn üst sınır
- **Env:** `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_API_BASE_URL` (`.env.example` güncel)
- **Testler:** `packages/ai` router + vision zinciri testleri (20 test)

### Import hattı (Phase 4)
- **Domain:** `packages/domain/src/recurring-detection.ts` — Türkçe ekstre satırları, min 2 tekrar (36 test)
- **API pipeline:** `extraction-pipeline.ts` — PDF metin varsa deterministik önce; düşük güven → AI merge; görüntü → vision router
- **Import service:** pipeline entegrasyonu
- **Mobil:** görüntü kalitesi 0.6, upload timeout 90 sn, daha anlaşılır hata mesajı
- **Import review:** boş aday → “Manuel ekle” butonu

### Tasarruf — yapay zeka analizi
- **API:** `GET /ai/savings-insights` — `insights.service.ts` + `insights.routes.ts`
- **Deterministik context:** dashboard rakamları → AI sadece Türkçe özet yazar; fallback deterministik
- **Aylık kalıcılık:** `SavingsInsight` modeli — kullanıcı + `periodMonth` (`YYYY-MM`) başına **ayda 1 analiz**
- **Domain:** `getInsightPeriodMonth`, `formatInsightPeriodLabel` (timezone: `Europe/Istanbul` varsayılan)
- **Mobil:** `SavingsInsightsCard` — başlık **“Yapay zeka analizi”**, dipnot: dönem + oluşturulma tarihi + “ay boyunca geçerli”
- **Mobil cache:** React Query 30 gün `staleTime` (sunucu kaynaklı aylık metin)
- **Migration:** `20260814200000_savings_insights_monthly`
- **Potansiyel tasarruf metni:** “İptal onayın bekleyen aboneliklerden tahmini tutar”

### Navigasyon & UI
- **Abonelik detayı:** `app/subscription/[id].tsx` (root stack) — ana sayfadan geri düğmesi düzgün çalışır
- **Root stack:** varsayılan `animation: 'none'`; detay `slide_from_right`
- **Cansy Score:** `CansyScoreArc` — ~220° yay, kalın stroke, thumb; `HomeCansyScoreCard` (176×176)
- **Tab bar:** `marginHorizontal: 20`, yüksek zIndex; **+ sekmesi odaktayken diğer tab etiketleri kaybolma bug'ı** giderildi (`tabBarShowLabel: false` kaldırıldı)
- **Root layout:** tema arka plan rengi (`contentStyle` + `GestureHandlerRootView`)

### Bildirimler
- **Yeni ekran:** `app/notifications.tsx` — push izni, hatırlatma ayarları, 14 günlük yenilemeler
- **Ana sayfa çan:** `/(tabs)/settings` yerine `/notifications`

### Görsel import performansı (kök neden + düzeltme)
- **Sorun:** `gemini-2.0-flash` 404 → OpenAI vision (~60 sn) → NVIDIA (görüntü desteklemez)
- **Çözüm:** geçerli model, vision-only zincir, timeout, küçük görüntü upload

---

## Önceki oturumlar (14 Ağustos — gündüz / 13 Ağustos)

### Phase 3 — Push hatırlatmalar
- `SubscriptionReminderCard`, `ReminderDayChips`, `use-subscription-reminder.ts`
- API + validation testleri

### Phase 2 UI polish
- Abonelikler listesi, yenilemeler timeline, detay hero + score
- `SavingsSummaryCard`, `MonthlySpendChart`, `ProviderLogo` (faviconV2)

### İptal / tasarruf / katalog (13 Ağustos)
- İptal sheet overlay, onaylanan tasarruf tek dönem tutarı
- Katalog çoklu plan, `ProviderCatalogSuggestion`

---

## Kısmen tamam / doğrulama gereken

- **Migration deploy:** `SavingsInsight` tablosu için:
  ```bash
  npm run db:migrate:deploy -w @cansy/api
  ```
  Ardından `dev:api` yeniden başlat.
- **Görsel import:** Gemini key + API restart sonrası ~10–20 sn hedef; canlı QA
- **Potansiyel tasarruf:** `projected_cancel` iptal açılışında oluşuyor; onay/ret ile temizleniyor
- **Insights yenileme:** Ayda 1 otomatik; material change / manuel yenile henüz yok (strateji konuşuldu, ertelendi)
- **Logo görünümü:** Simülatörde tüm katalog markalarında görsel QA
- **Mobil typecheck:** `(tabs)/_layout.tsx` `sceneContainerStyle`, `use-hide-tab-bar.ts` navigation tipleri (önceden var)

---

## Sonraki oturum için önerilen işler

### Öncelik 1 — Phase 4 import polish
- [x] Import review: tutar, döngü, yenileme tarihi düzenleme (onay öncesi)
- [x] `projected_cancel` tasarruf kaydı — iptal akışına bağlandı (`pending_cancel` + potansiyel kart)
- [ ] Görsel/PDF import uçtan uca QA (gerçek ekran görüntüsü + fatura)

### Öncelik 2 — Phase 5 başlangıcı
- [x] Tasarruf sayfası AI özeti (aylık kalıcı)
- [ ] Insights: iptal onayı sonrası material-change yenileme (opsiyonel, rate limit)
- [ ] i18n / dark mode polish

### Öncelik 3 — MVP çekirdek
- [ ] İptal router sonrası tasarruf onayı UX polish
- [ ] Keşfet / profil sekmeleri (MVP kapsamına göre)

### Bilinçli olarak ertelenen
- Web admin (`apps/admin`) — Phase 6; admin LLM seçici
- Banka/e-posta OAuth — ürün prensibi gereği yok
- MCP sunucusu — şimdilik gerek yok

---

## Önemli dosyalar (son değişiklikler)

| Alan | Dosya |
|------|--------|
| AI router | `packages/ai/src/router.ts`, `packages/ai/src/types.ts` |
| Gemini provider | `packages/ai/src/providers/gemini.ts` |
| Import pipeline | `apps/api/src/modules/import/extraction-pipeline.ts` |
| Tekrarlayan tespit | `packages/domain/src/recurring-detection.ts` |
| Savings insights API | `apps/api/src/modules/ai/insights.service.ts` |
| Insights migration | `apps/api/prisma/migrations/20260814200000_savings_insights_monthly/` |
| Aylık dönem hesabı | `packages/domain/src/dates.ts` (`getInsightPeriodMonth`) |
| Tasarruf insights UI | `apps/mobile/components/SavingsInsightsCard.tsx` |
| Tasarruf sekmesi | `apps/mobile/app/(tabs)/savings.tsx` |
| Bildirimler | `apps/mobile/app/notifications.tsx` |
| Abonelik detay (root) | `apps/mobile/app/subscription/[id].tsx` |
| Cansy Score yay | `apps/mobile/components/CansyScoreArc.tsx` |
| Ana sayfa score kartı | `apps/mobile/components/HomeCansyScoreCard.tsx` |
| Tab bar layout | `apps/mobile/app/(tabs)/_layout.tsx` |
| Root layout | `apps/mobile/app/_layout.tsx` |
| Import review kartı | `apps/mobile/components/ImportReviewCandidateCard.tsx` |
| İptal servisi | `apps/api/src/modules/cancellation/cancellation.service.ts` |
| Env şablonu | `.env.example` |
| Abonelik hatırlatma | `apps/mobile/components/SubscriptionReminderCard.tsx` |
| Marka logoları | `packages/config/src/provider-brands.ts` |
| Dashboard API | `apps/api/src/modules/dashboard/dashboard.service.ts` |

---

## Çalıştırma (hatırlatma)

```bash
npm run db:migrate:deploy -w @cansy/api   # SavingsInsight migration
npm run db:seed                            # katalog + fiyatlar
npm run dev:api
npm run dev:mobile:clear                   # localhost + cache temiz
```

**AI için `.env`:**
```bash
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.1-flash-lite
```

---

## Notlar

- Tasarım: v4 indigo soft-glass — `design/theme.ts` token'ları, renk hardcode etme.
- **Para / skor / tasarruf toplamları = deterministik kod + test.** AI sadece extract ve insights metni.
- **Onaylanan vs potansiyel tasarruf** asla karıştırılmamalı (`docs/06-DO-NOT.md`).
- Insights: ay boyunca aynı metin; yeni ayda otomatik yeni analiz. Model adı UI'da gösterilmez.
