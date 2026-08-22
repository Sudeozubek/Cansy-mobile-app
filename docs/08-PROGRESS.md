# 08 — Oturum İlerlemesi

> **Amaç:** Bir sonraki çalışmada nerede kaldığımızı hızlıca görmek.  
> **Son güncelleme:** 22 Ağustos 2026 — Yayın öncesi checklist eklendi

---

## Genel durum

**Faz:** **Launch hazırlığı** (önce altyapı → test → mağaza)  
**Yayın checklist:** [docs/09-LAUNCH-CHECKLIST.md](09-LAUNCH-CHECKLIST.md) — tamamladıkça orada işaretle, özet buraya yaz  
**Admin spec:** [docs/07-ADMIN-PANEL.md](07-ADMIN-PANEL.md)

| Alan | Durum |
|------|--------|
| Phase 6a (admin temel) | ✅ |
| Phase 6b-1 (engagement tier) | ✅ |
| Phase 6b-2 (support tickets) | ✅ |
| Phase 6b-3 (push kampanyaları) | ⏳ sırada |

---

## Bu oturumda tamamlananlar (15 Ağustos — Phase 6b-2 + düzeltmeler)

### API (additive — mobil kırılmaz)
- [x] Migration `20260815123000_support_tickets`
- [x] Migration `20260815124500_support_resolution_message` — `resolutionMessage` alanı
- [x] `POST /support/tickets` — mobil için hazır (henüz UI yok)
- [x] `GET/PATCH /admin/support/tickets/:id`
- [x] Dashboard `openSupportTickets` KPI
- [x] Audit log: `support.ticket.update`
- [x] Çözüm/kapatma durumunda `resolutionMessage` zorunlu (validation); Phase 6c’de e-posta gönderimi için hazır
- [x] `internalNote` yalnızca ekip içi — kullanıcıya gitmez

### Admin web — Destek modülü
- [x] **Destek** sayfası — liste, filtre, sayfalama
- [x] Ticket detay — kullanıcı mesajı, durum güncelleme, **kullanıcıya gidecek metin** (`resolutionMessage`) + **iç not** (`internalNote`) ayrı alanlar
- [x] Dashboard → “Açık destek” kartı (tıklanabilir)

### Admin web — polish (6a kapanış)
- [x] Paylaşılan `labels.ts` — durum, tier, destek etiketleri
- [x] `TierBadge`, `ErrorRetry`, `useAdminSession`, `useIsAdminActor`
- [x] Dashboard stat kartları → ilgili sayfaya link
- [x] Audit log sayfalama
- [x] Login: oturum varsa ana sayfaya yönlendirme
- [x] Sidebar’da giriş yapan rol (`admin` / `support`)

### Yetki & hata düzeltmeleri
- [x] `requireAdminOnly` — askıya alma, geri yükleme, silme, tier backfill yalnızca `admin` rolü (`support` okuyabilir, yazamaz)
- [x] Kullanıcı detay: kritik aksiyon butonları `support` rolünde gizli + açıklama metni
- [x] `api.ts` — gövdesiz POST’ta `Content-Type: application/json` gönderilmez (suspend vb. düzeldi)
- [x] API hata mesajları UI’da gösterilir (`ApiRequestError`)

### API stabilite (engagement job)
- [x] pg-boss: `createQueue` schedule öncesi (`engagement-tier.job.ts`)
- [x] Job worker başlatma hatası API’yi düşürmez (`server.ts` — log + devam)

### Bilinen dev tuzakları (güncel)
- Admin girişi `ERR_CONNECTION_REFUSED` → **API çalışmıyor**; `npm run dev:api` ayrı terminalde açık olmalı (admin tek başına yetmez)
- Terminalde `npm run dev:admin # yorum` **yazma** — `#` Vite’ı bozar
- Admin URL: **http://localhost:5180** (5173/5174 değil)

**Migration:** `npm run db:migrate:deploy -w @cansy/api`

---

## Önceki oturum (6b-1 + web polish)

### Auth düzeltmesi
- [x] Refresh token + `adminApiRequest` (401 → otomatik yenileme)
- [x] Hard refresh sonrası oturum doğrulama (`RequireAuth`)

### Engagement tier
- [x] Migration `20260815110000_engagement_tier`
- [x] `computeEngagementTier` + unit testler
- [x] pg-boss günlük job (03:00 Europe/Istanbul)
- [x] `POST /admin/jobs/recompute-engagement-tiers` (manuel backfill)
- [x] `GET /admin/segments`, `GET /admin/engagement/screens`
- [x] Kullanıcı listesi: tier kolonu + filtre

### Admin web
- [x] **Engagement** sayfası (tier kartları, segmentler, ekran heatmap tablosu)
- [x] Sidebar’da Engagement aktif

**Migration deploy:** `npm run db:migrate:deploy -w @cansy/api`  
**İlk tier hesaplama:** Engagement sayfasında “Tier’ları yeniden hesapla” veya API restart sonrası job

---

## Önceki oturum (15 Ağustos — Phase 6a Sprint 0)

### API
- [x] Kullanıcı filtreleri: `status`, `lastLogin`, `hasSubscription` (`admin-users-filters.ts`)
- [x] `DORMANT_DAYS` spec ile hizalandı (30 gün)
- [x] `GET /admin/users/:id/logins`, `/sessions`, `/subscriptions`
- [x] Unit test: `admin-users-filters.test.ts`

### Admin web
- [x] Kullanıcı listesi: filtre toolbar + pagination
- [x] Kullanıcı detay: Genel / Aktivite / Abonelikler tab’ları
- [x] Dashboard: uykuda etiketi 30g+

---

## Önceki oturum (15 Ağustos — Phase 6a temel)

### Veritabanı & API
- [x] Migration `20260815103000_admin_foundation` — Supabase’e deploy edildi
- [x] `UserRole` / `UserStatus`, `AdminAuditLog`
- [x] `/admin/dashboard/overview`, `/admin/users`, `/admin/users/:id`
- [x] `/admin/users/:id/suspend|unsuspend|restore|reset-onboarding` + soft delete
- [x] `/admin/audit-log`, `/admin/session`
- [x] `requireAdmin` middleware (admin + support)
- [x] Askıya alınan kullanıcı: login + JWT isteklerinde engel
- [x] `@cansy/shared-types` + `@cansy/validation` admin tipleri

### Admin web (`apps/admin`)
- [x] Vite + React — login, dashboard, kullanıcı listesi/detay, audit log
- [x] Sidebar + “Yakında” placeholder’lar (6b modülleri)
- [x] v4 indigo token’ları (`styles.css`)
- [x] Sabit dev portu **5180** (`strictPort: true`) — 5173 çakışması önlendi
- [x] `favicon.svg` + `index.html` link (404 favicon.ico giderildi)
- [x] `npm run dev:admin` (kök `package.json`)

### CORS & dev ergonomi
- [x] `LOCAL_DEV_CORS_ORIGINS` — development’ta `5180` (ve diğer lokal origin’ler) otomatik merge; `.env` drift’ine karşı
- [x] `.env.example` → `CORS_ORIGINS=…,http://localhost:5180`
- [x] **Test:** `packages/config/src/api-env.test.ts` — dev CORS merge
- [x] **Test:** `apps/api/src/app.test.ts` — admin origin (`5180`) OPTIONS preflight

### Operasyon
- [x] İlk admin kullanıcı atandı (`role = 'admin'`, Prisma `db execute`)
- [x] Admin girişi mobil ile aynı `/auth/login` + `/admin/session` rol kontrolü

### Bilinen dev tuzakları (dokümante)
- Terminalde `npm run dev:admin # yorum` **yazma** — `#` Vite’ı bozar, boş/404 sayfa
- Admin URL: **http://localhost:5180** (5173/5174 değil)
- CORS değişikliği sonrası **`npm run dev:api` yeniden başlat**

---

## Phase 5 — kapanış özeti (tamamlandı)

### QA (kullanıcı onayı)
- [x] Import, dark mode, product tour, iptal akışı QA
- [x] API staging + migration deploy
- [x] Store metinleri

### Product tour — 8 adım
- `ProductTourTooltipCard`, SVG dim mask, dinamik spotlight radius, `targetReady`
- **Testler:** `__tests__/product-tour.test.ts` (17 test)

### Phase 5 instrumentation
- User lifecycle alanları, analytics tabloları, `POST /analytics/events`

---

## Phase 6a — kalan

- [ ] Admin panel **tam uçtan uca QA** — login → filtre → kullanıcı detay tab’ları → suspend → audit log
- [ ] Production admin URL + CORS (deploy sonrası ayrı origin)

## Phase 6b+ (kalan)

- [x] Engagement tier (6b-1)
- [x] Support tickets (6b-2)
- [ ] Push kampanyaları (6b-3)
- [ ] E-posta kanalı + AI settings UI (6c) — `resolutionMessage` → resolve/close’da mail

---

## Launch hazırlığı (22 Ağustos 2026)

Detaylı madde listesi: **[09-LAUNCH-CHECKLIST.md](09-LAUNCH-CHECKLIST.md)**

| Aşama | Özet |
|-------|------|
| 1 Altyapı | ⏳ API production deploy, domain, env |
| 2 Yasal | ⏳ Gizlilik canlı doğrula; terms eksik |
| 3 Mobil → prod | ⏳ `EXPO_PUBLIC_API_URL` EAS’ta yok |
| 4 Test | ⏳ Production ile gerçek cihaz QA |
| 5 Google Play | ⏳ |
| 6 App Store | ⏳ Apple Developer enrollment takılı (Case 20000137720239) |
| 8 Admin panel | ⏳ Kod bitti (6a–6b-2); production deploy + QA → checklist Aşama 8 |

### Bu oturumda (checklist)

- [x] `09-LAUNCH-CHECKLIST.md` oluşturuldu

## EAS / Apple (ertelendi)

- Apple Developer Program — Support cevabı bekleniyor (Ryan, trusted device çakışması)
- Aktif olunca: `npx eas-cli@latest build --profile preview --platform ios`

---

## Çalıştırma

```bash
npm run db:migrate:deploy -w @cansy/api   # yeni migration varsa
npm run dev:api                            # :3000 — admin girişi için zorunlu
npm run dev:admin                          # :5180 — http://localhost:5180
npm run dev:mobile
```

**İki terminal:** Admin paneli API olmadan giriş yapamaz (`ERR_CONNECTION_REFUSED` on `:3000/auth/login`).

**Admin kullanıcı atama** (Prisma veya Supabase SQL Editor):

```bash
cd apps/api
npx prisma db execute --schema prisma/schema.prisma --stdin <<'SQL'
UPDATE "User" SET role = 'admin' WHERE email = 'senin@email.com';
SQL
```

**Roller:** `admin` — tam yetki (askıya alma, silme, job tetikleme). `support` — okuma + destek ticket güncelleme; kullanıcı aksiyonları yok.

---

## Testler (ilgili)

| Paket | Dosya | Not |
|-------|--------|-----|
| config | `packages/config/src/api-env.test.ts` | CORS merge |
| api | `apps/api/src/app.test.ts` | Admin preflight + auth |
| api | `apps/api/src/modules/admin/admin-users-filters.test.ts` | User filter where builder |
| api | `apps/api/src/lib/engagement-tier.test.ts` | Tier hesaplama |
| mobile | `apps/mobile/__tests__/product-tour.test.ts` | 17 test |

```bash
npm test -w @cansy/config
npm test -w @cansy/api
```

---

## Önemli dosyalar

| Alan | Dosya |
|------|--------|
| Admin spec | `docs/07-ADMIN-PANEL.md` |
| Admin app | `apps/admin/` |
| Admin API | `apps/api/src/modules/admin/` |
| Support API | `apps/api/src/modules/support/` |
| Support tipleri | `packages/shared-types/src/support.ts`, `packages/validation/src/support.ts` |
| Engagement job | `apps/api/src/jobs/engagement-tier.job.ts` |
| CORS config | `packages/config/src/api-env.ts` |
| Schema | `apps/api/prisma/schema.prisma` |
| Product tour | `apps/mobile/components/product-tour/` |

---

## Notlar

- Admin mobil uygulama içinde değil — ayrı web app (`5180`).
- Tasarım: v4 indigo soft-glass.
- Para / skor / tasarruf = deterministik; admin sadece operasyon.
