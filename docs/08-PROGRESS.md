# 08 — Oturum İlerlemesi

> **Amaç:** Bir sonraki çalışmada nerede kaldığımızı hızlıca görmek.  
> **Son güncelleme:** 15 Ağustos 2026 — Phase 5 kapatıldı, **Phase 6a** başladı

---

## Genel durum

**Faz:** **Phase 6a** — Admin panel temeli (`apps/admin` + `/admin/*` API)  
**Önceki faz:** **Phase 5** — tamamlandı (QA + store metinleri; EAS Apple Developer bekliyor)  
**MVP hedefi:** [docs/01-PRODUCT.md](01-PRODUCT.md) · **Admin spec:** [docs/07-ADMIN-PANEL.md](07-ADMIN-PANEL.md)

| Alan | Durum |
|------|--------|
| Phase 1–4 (mobil çekirdek + import) | ✅ |
| Phase 5 (i18n, dark mode, analytics, tour, store prep) | ✅ |
| Phase 6a (admin scaffold) | 🔄 devam ediyor |
| EAS / App Store build | ⏸ Apple Developer Support bekleniyor |

---

## Phase 5 — kapanış özeti (tamamlandı)

### QA (kullanıcı onayı)
- [x] Import QA — PDF + ekran görüntüsü uçtan uca
- [x] Dark mode QA — tüm ana akışlar
- [x] Product tour QA — spotlight hizası, light/dark kart polish
- [x] İptal akışı QA — Safari / in-app browser dönüşü
- [x] API staging + migration deploy
- [x] Store metinleri — gizlilik, destek, listing hazırlığı

### Product tour (coach marks) — 8 adım
- Adımlar: hero → score → bu hafta → tasarruf → `+` → abonelikler → tasarruf tab → ayarlar
- `ProductTourTooltipCard` — premium glass, progress dots, light/dark
- SVG dim mask + şekle göre dinamik spotlight radius
- `targetReady` scroll koordinasyonu (hero restart + tasarruf hizası)
- **Testler:** `__tests__/product-tour.test.ts` (17 test)

### Phase 5 instrumentation (önceden)
- `User` lifecycle: `firstLoginAt`, `lastLoginAt`, `lastSeenAt`, `loginCount`
- `UserSession`, `UserLoginEvent`, `AnalyticsEvent` + `POST /analytics/events`
- Mobil `trackScreen` + analytics events

---

## Phase 6a — devam eden işler

### Tamamlanan (bu oturum)
- [x] Prisma: `UserRole`, `UserStatus`, `AdminAuditLog` migration
- [x] API `/admin/*` — dashboard, users, suspend/unsuspend/restore, audit log
- [x] `requireAdmin` middleware + askıya alınan kullanıcı kontrolü
- [x] `apps/admin` — Vite + React (login, dashboard, users, audit log, sidebar)
- [x] `npm run dev:admin` script
- [x] `@cansy/shared-types` + `@cansy/validation` admin tipleri

### Kalan (6a)
- [ ] Migration deploy + ilk admin kullanıcı SQL
- [ ] Admin panel manuel QA (login → users → suspend → audit log)

### Henüz yapılmadı (6b+)
- Engagement sayfaları, push kampanyaları, support tickets
- AI settings UI, email/SMS kanalları

---

## EAS / Apple (ertelendi — Phase 6’yı bloklamaz)

- Apple Developer Program kaydı — Support cevabı bekleniyor
- Aktif olunca: `npx eas-cli@latest build --profile preview --platform ios`

---

## Çalıştırma

```bash
npm run db:migrate:deploy -w @cansy/api   # admin migration sonrası
npm run dev:api
npm run dev:admin                          # Phase 6a — http://localhost:5180
npm run dev:mobile
```

**İlk admin kullanıcı** (migration sonrası):
```sql
UPDATE "User" SET role = 'admin' WHERE email = 'senin@email.com';
```

---

## Önemli dosyalar (Phase 6)

| Alan | Dosya |
|------|--------|
| Admin spec | `docs/07-ADMIN-PANEL.md` |
| Admin app | `apps/admin/` |
| Admin API | `apps/api/src/modules/admin/` |
| Audit + role schema | `apps/api/prisma/schema.prisma` |
| Product tour | `apps/mobile/components/product-tour/`, `lib/product-tour/` |

---

## Notlar

- Tasarım: v4 indigo soft-glass — admin web’de de aynı token’lar.
- Admin mobil uygulama içinde **değil** — ayrı web app.
- Para / skor / tasarruf = deterministik; admin sadece operasyon.
