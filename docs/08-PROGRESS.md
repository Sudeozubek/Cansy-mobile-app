# 08 — Oturum İlerlemesi

> **Amaç:** Bir sonraki çalışmada nerede kaldığımızı hızlıca görmek.  
> **Son güncelleme:** 15 Ağustos 2026 — Phase 6b-1 engagement tier + Engagement modülü

---

## Genel durum

**Faz:** **Phase 6b-1** — Engagement tier + segmentasyon  
**Önceki:** Phase 6a Sprint 0 + auth refresh düzeltmesi ✅  
**Admin spec:** [docs/07-ADMIN-PANEL.md](07-ADMIN-PANEL.md)

| Alan | Durum |
|------|--------|
| Phase 6a (admin temel + filtreler + tabs) | ✅ |
| Phase 6b-1 (engagementTier + Engagement UI) | ✅ |
| Phase 6b-2 (support tickets) | ⏳ sırada |

---

## Bu oturumda tamamlananlar (15 Ağustos — Phase 6b-1)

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

## Phase 6b+ (henüz başlamadı)

- Engagement, push kampanyaları, support tickets, AI settings UI

---

## EAS / Apple (ertelendi)

- Apple Developer Program — Support cevabı bekleniyor
- Aktif olunca: `npx eas-cli@latest build --profile preview --platform ios`

---

## Çalıştırma

```bash
npm run db:migrate:deploy -w @cansy/api   # yeni migration varsa
npm run dev:api                            # API yeniden başlat (CORS için)
npm run dev:admin                          # http://localhost:5180
npm run dev:mobile
```

**Admin kullanıcı atama** (Prisma veya Supabase SQL Editor):

```bash
cd apps/api
npx prisma db execute --schema prisma/schema.prisma --stdin <<'SQL'
UPDATE "User" SET role = 'admin' WHERE email = 'senin@email.com';
SQL
```

---

## Testler (ilgili)

| Paket | Dosya | Not |
|-------|--------|-----|
| config | `packages/config/src/api-env.test.ts` | CORS merge |
| api | `apps/api/src/app.test.ts` | Admin preflight + auth |
| api | `apps/api/src/modules/admin/admin-users-filters.test.ts` | User filter where builder |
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
| CORS config | `packages/config/src/api-env.ts` |
| Schema | `apps/api/prisma/schema.prisma` |
| Product tour | `apps/mobile/components/product-tour/` |

---

## Notlar

- Admin mobil uygulama içinde değil — ayrı web app (`5180`).
- Tasarım: v4 indigo soft-glass.
- Para / skor / tasarruf = deterministik; admin sadece operasyon.
