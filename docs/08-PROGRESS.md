# 08 — Oturum İlerlemesi

> **Amaç:** Bir sonraki çalışmada nerede kaldığımızı hızlıca görmek.  
> **Son güncelleme:** 15 Ağustos 2026 — product tour (coach marks) eklendi

---

## Bu oturumda tamamlananlar (15 Ağustos — product tour)

### İlk giriş product tour (coach marks)
- **6 adım:** aylık toplam → Cansy Score → bu hafta → tasarruf → `+` tab → abonelikler tab
- **Spotlight overlay:** 4-parça dim mask + lavender ring; hole üzerinde dokunma bloklanır
- **Glass tooltip:** İlerle / Geri / Atla / Başla; adım sayacı (`1/6`)
- **Persist:** SecureStore `cansy.productTour` — `userId`, `status`, `step`, `eligible`
- **Yeni kayıt:** tur otomatik başlar (dashboard yüklendikten ~600ms sonra)
- **Yarım kalınca:** resume sheet — *Devam et* / *Baştan başla*
- **Ayarlar:** *Uygulama turunu tekrar göster*
- **i18n:** TR + EN (`productTour.*`)
- **Analytics:** `product_tour_started`, `step_viewed`, `back`, `skipped`, `completed`, `resumed`, `restarted`
- **Testler:** `__tests__/product-tour.test.ts` (12 test — persistence, logic, geometry, copy)

**Dosyalar:** `components/product-tour/*`, `lib/product-tour/*`, `store/product-tour-store.ts`

---

## Genel durum

**Faz:** **Phase 5** — polish, i18n, dark mode, analytics, store hazırlığı *(devam ediyor)*  
**EAS / App Store:** Expo projesi bağlı; **ilk iOS build Apple Developer kaydı tamamlanınca** (kullanıcı erteledi — $99/yıl)  
**Önceki faz:** Phase 4 (import + AI extract) — çekirdek tamam; **canlı import QA** kaldı  
**MVP hedefi:** [docs/01-PRODUCT.md](01-PRODUCT.md) · **Tasarım referansı:** `design/mockups/v4-*.png`

**AI stratejisi (üç hat, kısmen uygulandı):**

| Hat | Rol | Durum |
|-----|-----|--------|
| Import | AI extract → validate → kullanıcı onay → kayıt | Tamam (canlı QA bekliyor) |
| Para | Skor, tasarruf, grafik = %100 deterministik | Tamam |
| Insights | Hesaplanmış rakamları AI özetler (TR/EN locale) | API + mobil UI + aylık cache |

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, i18n + UX polish)

### i18n — locale switcher (tam akış)
- **`store/locale-store.ts`:** `tr` / `en` SecureStore persist
- **`lib/i18n/use-translation.ts`:** `{ t, locale, setLocale }` hook
- **`lib/i18n/locale.ts`:** `getLocale()`, `getT()` — format/alert gibi hook dışı kullanım
- **Tüm mobil ekranlar** statik `t` → `useTranslation()` geçişi (~33 ekran/bileşen)
- **`LanguageChips`:** etiketler **TR** / **EN** (tam dil adı değil)
- **Onboarding:** slaytlar → dil seçimi → auth (locale kaydedilir)
- **Ayarlar:** dil + tema bölümleri
- **`ScreenHeader`:** `t.common.back` (hardcoded “Geri” kaldırıldı)
- **`format.ts`**, **`app-alert.ts`:** `getT()` / `getLocale()` ile locale-aware format

### Cansy Score i18n
- **Domain:** `getCansyScoreReasons()` artık **reason code** döner (Türkçe string değil)
- **`lib/score-i18n.ts`:** `formatScoreBandLabel()`, `formatScoreReason()`
- **`tr.ts` / `en.ts`:** `score.bands`, `score.reasons`, `subscriptions.renewal*` string’leri
- **Güncellenen:** `score.tsx`, `CansyScoreRing`, `CansyScoreArc`

### AI savings insights — locale
- **API:** `GET /ai/savings-insights?locale=tr|en`
- **`insights-locale.ts`:** locale’e göre system prompt + deterministik fallback metinleri
- **DB:** `SavingsInsight.locale` kolonu; unique `(userId, periodMonth, locale)`
- **Migration:** `20260814233000_savings_insights_locale`
- **Mobil:** `use-savings-insights.ts` locale’i query + React Query key’e ekler
- **`SavingsInsightsCard`:** locale-aware dönem/tarih formatı
- **Testler:** `insights.service.test.ts` (TR + EN deterministik)

### Abonelik ekleme UX
- Başarı **Alert** modalı kaldırıldı (manuel, katalog/plan, import onay)
- **`navigateAfterSubscriptionsCreated()`:** tek abonelik → detay; çoklu → liste
- **`lib/navigation.ts`**

### Abonelik detay
- **`heroGlow`** şeffaf katman kaldırıldı (`subscription/[id].tsx`)

### Ana sayfa — “Bu hafta” timeline (v4 mockup)
- **`RenewalTimelineRow`:** sürekli dikey çizgi + nokta; ayırıcı yalnızca içerik sütununda
- Noktalar 44px logo dikey ortasıyla hizalı; üst/alt satır noktaları birleşir
- **Kapsam:** `home.tsx` + `renewals.tsx` (aynı bileşen)

### Bilinen / doğrulama
- **Supabase P1001:** ara sıra `Can't reach database server` (dil değişikliğiyle ilgili değil); proje pause / pooler ağı kontrol et
- **Migration deploy bekliyor:** `20260814233000_savings_insights_locale` (+ önceki `20260814200000` deploy edilmediyse)

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, Expo / EAS hazırlık)

### Expo projesi bağlandı
- **`app.json`:** `extra.eas.projectId` = `5bd3be4f-a755-461b-a711-b9802bb3deb1`
- **`app.json`:** `owner` = `sudeozubeks-team`
- Expo hesabı: `sudeozubek` / `sudeozubeks-team` (Owner)
- **`eas-cli` komutu:** `npx eas` değil → `npx eas-cli@latest` (check-store script güncellendi)

### EAS iOS build denemesi (tamamlanmadı — bilinçli erteleme)
- `eas-cli login` ✅
- `eas build --profile preview --platform ios` → Apple ID doğrulandı ama **Developer Program kaydı tamamlanamadı**
- Hata: *"Your enrollment could not be completed at this time"* / ödeme alınmadı
- **Karar:** Uygulama bitene kadar EAS build ertelendi; geliştirme `npm run dev:mobile` + simulator ile devam

### Bağımlılıklar
- `sharp` eklendi (`generate:icons`) → kök **`package-lock.json`** npm tarafından güncellendi (commit et; elle düzenleme)

---

## Sıradaki adım (EAS hariç — öncelik sırası)

1. **Phase 4 kapanış — canlı import QA**  
   Gerçek PDF + ekran görüntüsü yükle → review → kayıt uçtan uca (`GEMINI_API_KEY` + `dev:api` açık).

2. **Dark mode QA (simulator)**  
   Tüm tab ekranları + auth + onboarding + abonelik detay + import review + sheet'ler.

3. **API deploy (staging)**  
   `EXPO_PUBLIC_API_URL` localhost yerine canlı URL; mobil gerçek cihazda test için (EAS beklemeden LAN/simulator + ileride telefon).

4. **İptal akışı cihaz QA**  
   Safari / in-app browser dönüşü, `pending_cancel` → onay → tasarruf.

5. **Opsiyonel polish**  
   Insights: iptal onayı sonrası material-change yenileme; logo görünümü katalog QA.

**EAS / store (kullanıcı hazır olunca):** Apple Developer aktif → `npx eas-cli@latest build --profile preview --platform ios` veya Android APK (ücretsiz).

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, Phase 5 başlangıç)

### Dark mode — kök yüzey
- **`app/_layout.tsx`:** `ThemedAppShell` — `GestureHandlerRootView` arka planı `colors.bg` (sabit `colorTokens.light.bg` kaldırıldı)
- `ThemeProvider` içinde sarıldı; stack `contentStyle` zaten temalıydı

### i18n altyapısı
- **`lib/i18n/index.ts`:** `tr` (varsayılan) + `en` iskelet export
- **`lib/i18n/tr.ts`:** `common.brandName`, `common.ok`, `errors.*` bloğu
- **`lib/app-alert.ts`:** `showAppAlert` — marka başlığı + opsiyonel buton callback
- Ana akışlarda `Alert.alert('Cansy', …)` → `showAppAlert` / `t.errors.*` (detay, liste, import, manuel, plan, ayarlar, hatırlatma)

### Analytics instrumentation
- **`lib/analytics-events.ts`:** tip güvenli olaylar + helper'lar
- **Olaylar:** `cancellation_opened`, `cancellation_url_opened`, `cancellation_confirmed`, `cancellation_failed`, `subscription_deleted`, `import_started`, `import_review_opened`, `import_completed`, `import_failed`, `subscription_created`, `subscription_create_failed`, `push_permission_result`, `onboarding_completed`, `login_completed`, `register_completed`
- **Pre-auth kuyruk:** onboarding gibi giriş öncesi olaylar SecureStore'da bekler; login/register sonrası `replayPendingAnalytics`
- **Bağlantılar:** iptal hunisi, import hunisi, abonelik ekleme/silme, push izni, auth, onboarding

### Kalan (Phase 5)
- [x] App icon / splash (`apps/mobile/assets/` — `npm run generate:icons -w @cansy/mobile`)
- [x] Gizlilik politikası API route (`GET /privacy` → `apps/api/static/privacy.html`)
- [x] Store pre-flight script (`npm run check:store -w @cansy/mobile`)
- [x] Expo projectId + owner (`app.json`)
- [ ] **EAS build** — Apple Developer aktif olunca (ertelendi)
- [ ] `cansy.app/privacy` → API `/privacy` redirect (veya statik CDN)
- [x] i18n locale switcher (onboarding + ayarlar, SecureStore persist)
- [x] i18n: tüm ekranlar `useTranslation()` + Cansy Score reason/band çevirileri
- [x] Insights locale (API `?locale=` + migration + mobil query)
- [x] Abonelik ekleme: başarı modalı yok, akıllı yönlendirme
- [x] Ana sayfa “Bu hafta” timeline (mockup uyumlu birleşik çizgi)
- [ ] Dark mode QA — ana ekranlar simulator/cihazda test
- [x] Store altyapısı: `eas.json`, gizlilik/destek linkleri, iOS/Android izin metinleri
- [x] `en.ts` tam çeviri (store prep)
- [x] Tab bar altı fade (`TabBarBottomFade`) — scroll içeriği cam navbar altından görünmez

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, store deploy prep)

### Gizlilik politikası — API
- **`GET /privacy`:** auth gerektirmez; `apps/api/static/privacy.html` sunar
- Mobil `legal/privacy-tr.html` referans kopya (senkron tut)

### Store pre-flight
- **`scripts/check-store-readiness.mjs`:** asset + `app.json` doğrulama, `eas init` uyarısı
- **`npm run check:store -w @cansy/mobile`**

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, store assets)

### App icon & splash (v4 indigo)
- **`scripts/generate-app-icons.mjs`:** SVG → PNG (`sharp`) — icon 1024, adaptive, splash 512, notification 96
- **`npm run generate:icons -w @cansy/mobile`** ile yeniden üretilebilir
- **`app.json`:** sahte `projectId` kaldırıldı (`eas init` gerçek ID ekler)

### Gizlilik politikası (store)
- **`apps/mobile/legal/privacy-tr.html`:** KVKK uyumlu MVP metin — cansy.app/privacy'ye deploy et
- **`eas.json`:** preview/production `EXPO_PUBLIC_PRIVACY_POLICY_URL` env

### EAS build komutları
- `build:preview:ios` / `build:preview:android` / `build:production` script'leri


### Tab bar fade
- **`TabBarBottomFade`:** tüm tab ekranlarında navbar üstü gradient scrim
- **Ayarlar + Tasarruf + Ekle:** `ScrollView` + `bottomInset` (ana sayfa ile aynı düzen)

### i18n
- **`en.ts`:** `tr` ile aynı yapıda tam İngilizce çeviri
- Placeholder'lar externalize: manuel ekleme, plan tarihleri, import review, abonelik detay
- `auth.replayOnboarding` (dev)

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, dark mode + store)

### Dark mode geçişi
- **`design/theme.ts`:** `onPrimary` token (seçili chip / primary buton metni)
- **Sabit `colors.light.*` kaldırıldı** — auth, onboarding, splash, add akışı (katalog, manuel, plan, import), PasswordStrengthMeter
- **Bileşenler:** Button, ReminderDayChips, QueryStateView, SwipeableCancelledSubscriptionRow, CansyScoreArc, tab bar + butonu

### Store hazırlığı
- **`apps/mobile/eas.json`:** development / preview / production profilleri
- **`app.json`:** dark splash, iOS galeri izin metni, Android bildirim izni, `ITSAppUsesNonExemptEncryption`
- **`lib/open-legal-url.ts`:** gizlilik + destek e-posta
- **Ayarlar:** Gizlilik politikası + destek bölümü
- **`.env.example`:** `EXPO_PUBLIC_PRIVACY_POLICY_URL`, `EXPO_PUBLIC_SUPPORT_EMAIL`

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, abonelikler swipe sil)

### İptal edilenler — sola kaydırarak sil
- **`SwipeableCancelledSubscriptionRow`:** yalnızca `status === 'cancelled'` satırlarda; sağda kırmızı Sil aksiyonu
- **Onay:** detay ekranıyla aynı `deleteConfirm` metni
- **Kapsam:** “Tümü” görünümünde yalnızca *İptal edilenler* bölümü; “İptal Edilen” filtresinde tüm liste
- Aktif / `pending_cancel` satırlarda swipe yok

---

## Bu oturumda tamamlananlar (14 Ağustos — gece, iptal akışı + UX)

### İptal sayfası yönlendirme (mobil)
- **Kök neden:** RN modal kapanırken `WebBrowser` `locked` / anında kapanma; 2.5 sn timeout tarayıcıyı zorla kapatıyordu; `Linking` fallback → Expo Go beyaz ekran
- **`open-external-url.ts`:** `openCancellationUrl` — sheet önce kapanır, in-app Safari **timeout’suz**, kapatma = başarı; sistem Safari son çare
- **ChatGPT URL:** `chat.openai.com/#…` → `chatgpt.com/#settings/Account` (`normalizeCancellationBrowserUrl` + katalog)
- **Dış Safari dönüşü:** `external-browser-session`, `recover-app-surface` (splash), `useCancellationReturn` + `router.replace`
- **Oturum devamı:** `cancelData` varsa API’ye tekrar gitmeden sheet açılır; loading state ayrıldı
- **Testler:** `open-external-url`, `external-browser-session` (22 mobil test)

### İptal onay & başarı UI (v4 uyumlu)
- **`CancellationSuccessSheet`:** sistem `Alert` yerine glass sheet — yeşil gradient, tutar, “Tamam”
- **“İptal ettin mi?”:** “Aboneliği tut” kaldırıldı; **Henüz değil** kart içinde (`SecondaryButton`); **Evet, iptal ettim** kart dışında
- **i18n:** `cancelSuccessTitle`, `cancelSuccessMessage`, `cancelSuccessDone`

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

- **Migration deploy:** `SavingsInsight` + locale kolonu için:
  ```bash
  npm run db:migrate:deploy -w @cansy/api
  ```
  Bekleyen: `20260814200000_savings_insights_monthly`, `20260814233000_savings_insights_locale`  
  Ardından `dev:api` yeniden başlat.
- **Supabase bağlantısı:** P1001 pooler timeout — dashboard 500; login bazen geçer; proje pause / ağ / `.env` `DATABASE_URL` kontrol
- **Görsel import:** Gemini key + API restart sonrası ~10–20 sn hedef; canlı QA (Phase 4 kapanış maddesi)
- **İptal Safari:** In-app Safari tercih; tam Safari fallback’inde surface recovery — cihazda doğrula
- **Potansiyel tasarruf:** `projected_cancel` iptal açılışında oluşuyor; onay/ret ile temizleniyor
- **Insights yenileme:** Ayda 1 otomatik; material change / manuel yenile henüz yok (Phase 5 opsiyonel)
- **Logo görünümü:** Simülatörde tüm katalog markalarında görsel QA

---

## Sonraki oturum — Phase 5 (sıradaki faz)

**Phase 5 kapsamı** ([AGENTS.md](../AGENTS.md)): polish, **i18n**, **dark mode**, analytics **instrumentation**, store readiness, `User` lifecycle alanları.

### Öncelik 1 — Phase 5 çekirdek (EAS build hariç)
- [x] Dark mode tutarlılık geçişi (auth, onboarding, add akışı, token'lar)
- [x] i18n: placeholder'lar + `en.ts` tam çeviri
- [x] i18n locale switcher + tüm ekranlar + Score/insights locale
- [x] Analytics instrumentation (huni + hata + auth/onboarding/push)
- [x] Store altyapısı: EAS config, gizlilik/destek, izin metinleri, Expo projectId
- [x] Store asset QA: icon, splash, adaptive, notification icon
- [x] Ana sayfa timeline UX (mockup v4-01)
- [ ] Dark mode QA (simulator)
- [ ] EAS preview build — **Apple Developer sonrası** (ertelendi)
- [ ] DB migration deploy (insights locale) — Supabase erişimi gerekli

### Öncelik 2 — Phase 4 kapanış (sıradaki iş)
- [ ] Görsel/PDF import uçtan uca QA (gerçek ekran görüntüsü + fatura)

### Öncelik 3 — Phase 5 polish
- [x] İptal router sonrası tasarruf onayı UX (success sheet + confirm düzeni)
- [x] Tasarruf sayfası AI özeti (aylık kalıcı)
- [ ] Insights: iptal onayı sonrası material-change yenileme (opsiyonel)
- [ ] Keşfet / profil sekmeleri (MVP kapsamına göre — `01-PRODUCT` kontrol)

### Bilinçli olarak ertelenen
- Web admin (`apps/admin`) — Phase 6; admin LLM seçici
- Banka/e-posta OAuth — ürün prensibi gereği yok
- MCP sunucusu — şimdilik gerek yok

---

## Önceki “sonraki oturum” listesi (arşiv)

### Phase 4 import polish (tamamlananlar)
- [x] Import review: tutar, döngü, yenileme tarihi düzenleme (onay öncesi)
- [x] `projected_cancel` tasarruf kaydı — iptal akışına bağlandı

### Phase 5 başlangıcı (tamamlananlar)
- [x] Tasarruf sayfası AI özeti (aylık kalıcı)

---

## Önemli dosyalar (son değişiklikler)

| Alan | Dosya |
|------|--------|
| AI router | `packages/ai/src/router.ts`, `packages/ai/src/types.ts` |
| Gemini provider | `packages/ai/src/providers/gemini.ts` |
| Import pipeline | `apps/api/src/modules/import/extraction-pipeline.ts` |
| Tekrarlayan tespit | `packages/domain/src/recurring-detection.ts` |
| Savings insights API | `apps/api/src/modules/ai/insights.service.ts` |
| Insights locale | `apps/api/src/modules/ai/insights-locale.ts` |
| Insights migration | `apps/api/prisma/migrations/20260814200000_savings_insights_monthly/`, `20260814233000_savings_insights_locale/` |
| Locale store | `apps/mobile/store/locale-store.ts` |
| useTranslation | `apps/mobile/lib/i18n/use-translation.ts` |
| Language chips | `apps/mobile/components/LanguageChips.tsx` |
| Score i18n | `apps/mobile/lib/score-i18n.ts` |
| Timeline satırı | `apps/mobile/components/RenewalTimelineRow.tsx` |
| Ekleme sonrası nav | `apps/mobile/lib/navigation.ts` |
| Aylık dönem hesabı | `packages/domain/src/dates.ts` (`getInsightPeriodMonth`) |
| Tasarruf insights UI | `apps/mobile/components/SavingsInsightsCard.tsx` |
| Tasarruf sekmesi | `apps/mobile/app/(tabs)/savings.tsx` |
| Bildirimler | `apps/mobile/app/notifications.tsx` |
| Abonelik listesi | `apps/mobile/app/(tabs)/subscriptions/index.tsx` |
| Swipe sil (iptal) | `apps/mobile/components/SwipeableCancelledSubscriptionRow.tsx` |
| Cansy Score yay | `apps/mobile/components/CansyScoreArc.tsx` |
| Ana sayfa score kartı | `apps/mobile/components/HomeCansyScoreCard.tsx` |
| Tab bar layout | `apps/mobile/app/(tabs)/_layout.tsx` |
| Root layout | `apps/mobile/app/_layout.tsx` |
| i18n | `apps/mobile/lib/i18n/` (`tr.ts`, `en.ts`, `index.ts`) |
| App alert helper | `apps/mobile/lib/app-alert.ts` |
| Analytics events | `apps/mobile/lib/analytics-events.ts` |
| Import review kartı | `apps/mobile/components/ImportReviewCandidateCard.tsx` |
| İptal servisi | `apps/api/src/modules/cancellation/cancellation.service.ts` |
| İptal URL açma | `apps/mobile/lib/open-external-url.ts` |
| Dış tarayıcı dönüşü | `apps/mobile/lib/external-browser-session.ts`, `recover-app-surface.ts` |
| İptal sheet | `apps/mobile/components/CancellationSheet.tsx` |
| İptal başarı sheet | `apps/mobile/components/CancellationSuccessSheet.tsx` |
| ChatGPT iptal URL | `apps/api/prisma/catalog.ts` (`chatgpt.com/#settings/Account`) |
| Gizlilik route | `apps/api/static/privacy.html`, `apps/api/src/modules/legal/legal.routes.ts` |
| Store check | `apps/mobile/scripts/check-store-readiness.mjs` |
| Expo config | `apps/mobile/app.json` (projectId, owner) |
| App icons script | `apps/mobile/scripts/generate-app-icons.mjs` |
| Env şablonu | `.env.example` |
| Abonelik hatırlatma | `apps/mobile/components/SubscriptionReminderCard.tsx` |
| Marka logoları | `packages/config/src/provider-brands.ts` |
| Dashboard API | `apps/api/src/modules/dashboard/dashboard.service.ts` |

---

## Çalıştırma (hatırlatma)

```bash
npm run db:migrate:deploy -w @cansy/api   # SavingsInsight + locale migration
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
- **Bağımlılıklar:** Sadece `package.json` düzenle; kök `package-lock.json` npm'in ürettiği kilit dosyası — commit et, elle düzenleme.
