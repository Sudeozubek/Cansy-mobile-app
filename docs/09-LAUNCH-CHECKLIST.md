# 09 — Yayın Öncesi Kontrol Listesi

> **Amaç:** Mağazaya (Play Store / App Store) çıkmadan önce ve çıkarken yapılacakların tek listesi.  
> Tamamladıkça `[ ]` → `[x]` işaretle. Özet durumu [08-PROGRESS.md](08-PROGRESS.md) dosyasına yaz.

**Son güncelleme:** 22 Ağustos 2026

---

## Nasıl kullanılır?

1. **Aşama 1–4** → Uygulamanın gerçek kullanıcıya hazır olması (mağaza hesabı gerekmez).
2. **Aşama 5–6** → Google Play ve App Store işleri (hesap + yükleme).
3. **Aşama 7** → Launch sonrası operasyon (acil değil).

**Semboller**

| İşaret | Anlam |
|--------|--------|
| `[x]` | Bitti |
| `[ ]` | Henüz yapılmadı |
| **Blokör** | Bunlar olmadan canlı kullanıcı / mağaza olmaz |

---

## Özet tablo

| Aşama | Konu | Durum |
|-------|------|--------|
| 1 | Altyapı (sunucu, domain, env) | ⏳ |
| 2 | Yasal sayfalar | ⏳ |
| 3 | Uygulama production bağlantısı | ⏳ |
| 4 | Test (gerçek cihaz) | ⏳ |
| 5 | Google Play | ⏳ |
| 6 | App Store | ⏳ (Apple Developer takılı) |
| 7 | Launch sonrası (opsiyonel) | ⏳ |
| 8 | Admin panel (mobil launch için şart değil) | ⏳ bkz. Aşama 8 |

---

## Aşama 1 — Altyapı (internet + sunucu)

> Telefon uygulaması veriyi **senin bilgisayarından** alamaz. Sunucu 7/24 internette açık olmalı.

### 1.1 Domain ve DNS

- [ ] `cansy.app` domain aktif (veya kullanılacak domain netleşti)
- [ ] DNS: `api.cansy.app` → sunucu hosting’ine yönlendirildi
- [ ] DNS: `cansy.app` → web sitesi / gizlilik sayfası hosting’ine yönlendirildi
- [ ] SSL sertifikası (HTTPS) — hosting genelde otomatik verir

### 1.2 Veritabanı (Supabase)

- [ ] Production Supabase projesi hazır
- [ ] `DATABASE_URL` ve `DIRECT_URL` production değerleri `.env` / hosting secret’larında
- [ ] Tüm migration’lar deploy edildi: `npm run db:migrate:deploy -w @cansy/api`
- [ ] Provider kataloğu / seed verisi production’da mevcut (gerekliyse)

### 1.3 API sunucusu (Fastify)

- [ ] Hosting seçildi (Railway, Render, Fly.io, VPS vb.)
- [ ] API deploy edildi ve sürekli çalışıyor
- [ ] Production URL net: `https://api.cansy.app` (veya geçici hosting URL’si)
- [ ] `GET https://api.../health` veya benzeri endpoint yanıt veriyor
- [ ] `GET https://api.../privacy` gizlilik sayfasını döndürüyor

### 1.4 Production ortam değişkenleri (güvenlik)

- [ ] `NODE_ENV=production`
- [ ] `JWT_SECRET` — güçlü, rastgele, `change-me` **değil**
- [ ] `OPENAI_API_KEY` / `GEMINI_API_KEY` — production key’ler ayarlandı
- [ ] `CORS_ORIGINS` — production origin’ler eklendi (gerekirse admin URL)
- [ ] `SUPABASE_SERVICE_ROLE_KEY` — sadece sunucuda, repoda yok
- [ ] `.env` dosyası repoya commit edilmedi

### 1.5 Arka plan işleri (pg-boss)

- [ ] API process’i sürekli çalışıyor (hatırlatma job’ları için **blokör**)
- [ ] `DIRECT_URL` (port 5432) pg-boss için doğru
- [ ] Engagement tier günlük job log’da hata vermiyor

### 1.6 E-posta ve destek

- [ ] `destek@cansy.app` kutusu kuruldu ve test maili alındı
- [ ] Ayarlardaki destek linki (`mailto:`) çalışıyor

---

## Aşama 2 — Yasal ve güven

> Mağaza formlarından önce de kullanıcıların görebileceği sayfalar hazır olmalı.

### 2.0 Uygulama içi — mağaza zorunluları

> **Kodda var mı?** = uygulamada özellik yazılı. **Çalışıyor mu?** = production build + canlı sunucu ile test.

| Özellik | Kodda | Checklist | Not |
|---------|--------|-----------|-----|
| Kayıt / giriş / çıkış | ✅ | Aşama 4 test | |
| Gizlilik politikası linki (Ayarlar) | ✅ | [ ] production’da URL açılıyor | `EXPO_PUBLIC_PRIVACY_POLICY_URL` |
| Destek iletişimi (Ayarlar) | ✅ | [ ] mailto çalışıyor | `destek@cansy.app` |
| Hesabı sil (Ayarlar) | ✅ | [ ] production’da test | Apple/Google zorunlu |
| **Kullanım şartları linki (Ayarlar)** | ❌ | [ ] eklenecek | Web sayfası + uygulama linki |
| Bildirim izni metni | ✅ | Aşama 4 | Android + iOS sistem diyaloğu |
| Galeri izni metni (import) | ✅ | Aşama 4 | `app.json` Türkçe açıklama |
| Production sunucuya bağlanma | ❌ config | Aşama 3 | `EXPO_PUBLIC_API_URL` — **blokör** |

**Uygulama içi — kodda zaten var (sadece doğrula):**

- [x] Kayıt ol / giriş yap (`app/auth.tsx`)
- [x] Çıkış yap (`settings.tsx`)
- [x] Gizlilik politikası satırı (`settings.tsx` → `openPrivacyPolicy`)
- [x] Destek / iletişim (`settings.tsx` → `openSupportEmail`)
- [x] Hesabı sil akışı (`settings.tsx` → `deleteAccount`)
- [x] Bildirim ayarları ekranı (`app/notifications.tsx`)
- [x] İzin açıklamaları (`app.json` — galeri, bildirim)

**Uygulama içi — yapılması gereken (launch blokörü):**

- [ ] Ayarlar’a **Kullanım şartları** linki ekle (`https://cansy.app/terms`)
- [ ] `EXPO_PUBLIC_API_URL` production adresi EAS build’e yaz (localhost olmamalı)
- [ ] Production build’de gizlilik linki “yapılandırılmadı” uyarısı göstermemeli

**Uygulama içi — launch için şart değil (polish):**

- Abonelik notları UI, ana sayfa son aktivite, kamera import, uygulama içi destek formu, passwordless giriş → bkz. Aşama 3.4

### 2.1 Gizlilik politikası

- [x] Metin hazır (`apps/api/static/privacy.html`, mobil kopya)
- [ ] `https://cansy.app/privacy` tarayıcıda açılıyor
- [ ] Uygulama ayarlarındaki “Gizlilik politikası” linki bu URL’ye gidiyor

### 2.2 Kullanım şartları

- [ ] Metin yazıldı (TR; isteğe bağlı EN)
- [ ] `GET /terms` veya statik sayfa yayında
- [ ] `https://cansy.app/terms` tarayıcıda açılıyor
- [ ] **Uygulama Ayarlar’da link** (gizlilik satırının yanında) — **henüz kodda yok**
- [ ] Mağaza listesinde linklenecek (Aşama 5–6)

### 2.3 Hesap silme (mağaza zorunluluğu)

- [x] API: `DELETE /me` (şifre ile)
- [x] Mobil: Ayarlar → hesabı sil akışı
- [ ] Production’da uçtan uca test edildi

---

## Aşama 3 — Mobil uygulama → production bağlantısı

> Mağazaya yüklemeden önce build’in gerçek sunucuya bakması gerekir.

### 3.1 EAS / Expo build ayarları

- [x] `eas.json` production profili var
- [x] EAS project bağlı (`app.json` → `extra.eas.projectId`)
- [x] `EXPO_PUBLIC_PRIVACY_POLICY_URL` EAS’ta ayarlı
- [ ] **`EXPO_PUBLIC_API_URL`** → `https://api.cansy.app` (EAS env veya `eas.json`) **blokör**
- [ ] `EXPO_PUBLIC_SUPPORT_EMAIL` production’da doğru (varsayılan: destek@cansy.app)
- [ ] `npm run check:store -w @cansy/mobile` hatasız geçiyor

### 3.2 Store asset’leri (kod tarafı)

- [x] App icon (`assets/icon.png`)
- [x] Android adaptive icon
- [x] Splash screen
- [x] Bildirim ikonu
- [x] Bundle ID / package: `com.cansy.app`

### 3.3 Push bildirimleri (Expo)

- [ ] EAS’ta Android FCM / iOS push credentials yapılandırıldı (platform build öncesi)
- [ ] Gerçek cihazda push token API’ye kaydoluyor
- [ ] Hatırlatma bildirimi test edildi (Aşama 4)

### 3.4 İsteğe bağlı polish (launch blokörü değil)

- [ ] Abonelik detayında notlar düzenleme UI
- [ ] Ana sayfada `recentActivity` gösterimi
- [ ] Import: kamera ile fotoğraf (şu an galeri var)
- [ ] Uygulama içi destek formu (`POST /support/tickets` — API hazır, UI yok)
- [ ] Passwordless giriş (ürün spec’inde var, kodda yok)

---

## Aşama 4 — Test (gerçek cihaz, production sunucu)

> Simülatör yeterli değil. Kendi telefonunda, **production API** ile dene.

### 4.1 Temel akışlar

- [ ] Kayıt ol (yeni e-posta)
- [ ] Giriş yap / çıkış yap
- [ ] Katalogdan abonelik ekle (< 30 sn)
- [ ] Manuel abonelik ekle
- [ ] Abonelik düzenle / sil
- [ ] PDF içe aktar → incele → onayla
- [ ] Görüntü içe aktar (galeri)
- [ ] İptal et → dış link → dönüş → onayla → tasarruf görünsün
- [ ] Cansy Score ve tasarruf ekranları doğru veri gösteriyor

### 4.2 Bildirimler ve ayarlar

- [ ] Push izni verildi
- [ ] Hatırlatma günü (1/3/7/14) değişiyor
- [ ] Yenileme yaklaşınca bildirim geliyor (veya test job ile doğrulandı)
- [ ] Gizlilik politikası linki açılıyor
- [ ] Destek e-postası açılıyor
- [ ] Karanlık mod / dil değişimi çalışıyor
- [ ] Hesap silme çalışıyor

### 4.3 Admin

> Mobil mağaza launch’ı için **şart değil**. Detaylı liste: **Aşama 8**.

- [ ] Aşama 8’deki “production’da çalışsın” maddeleri (deploy + CORS + QA)

---

## Aşama 8 — Admin panel

> **Önemli:** Admin panel kullanıcıların indirdiği uygulamanın parçası değil — **senin ve ekibin için** web arayüzü (`apps/admin`, lokalde `http://localhost:5180`).  
> Play Store / App Store yayını **Aşama 8 olmadan** yapılabilir.  
> Spec: [07-ADMIN-PANEL.md](07-ADMIN-PANEL.md)

### 8.0 Özet — ne bitti, ne kaldı?

| Modül | Kodda | Production’da çalışıyor mu? |
|-------|--------|------------------------------|
| Giriş (admin/support rolü) | ✅ | ⏳ deploy sonrası |
| Dashboard (KPI kartları) | ✅ | ⏳ |
| Kullanıcı listesi + filtre | ✅ | ⏳ |
| Kullanıcı detay (Genel / Aktivite / Abonelikler) | ✅ | ⏳ |
| Askıya al / geri yükle / sil / onboarding sıfırla | ✅ | ⏳ |
| Engagement (tier, segment, ekran heatmap) | ✅ | ⏳ |
| Destek talepleri (liste + detay + çözüm metni) | ✅ | ⏳ |
| Audit log | ✅ | ⏳ |
| Bildirim kampanyaları (6b-3) | ❌ Yakında | — |
| AI & Ayarlar (6c) | ❌ Yakında | — |
| E-posta kanalı | ❌ | — |
| Katalog / import debug / raporlar | ❌ | — |

### 8.1 Senin günlük kullanımın için — önerilen minimum

Bunlar olmadan admin **sadece localhost’ta** çalışır; gerçek kullanıcıları yönetemezsin.

- [ ] Production API deploy edildi (Aşama 1) — admin de aynı API’yi kullanır
- [ ] Admin web deploy edildi (Vite build → hosting; örn. `admin.cansy.app` veya geçici URL)
- [ ] `VITE_API_URL` production API adresine ayarlandı (`apps/admin/.env`)
- [ ] API `CORS_ORIGINS` içine admin production URL eklendi
- [ ] En az bir kullanıcıya `role = 'admin'` atandı (SQL / Prisma)
- [ ] Production admin’de giriş yapılabiliyor
- [ ] **Uçtan uca QA:** login → kullanıcı ara → detay tab’ları → askıya al → audit log’da kayıt

### 8.2 Kodda zaten bitenler (tekrar yapma)

- [x] Phase **6a** — dashboard, kullanıcılar, audit, sidebar
- [x] Phase **6b-1** — engagement tier + job + segmentler
- [x] Phase **6b-2** — destek talepleri (API + admin UI)
- [x] `support` rolü — okuma + ticket; kritik kullanıcı aksiyonları gizli
- [x] Refresh token + oturum yenileme (admin web)

### 8.3 Spec’e göre henüz yapılmayanlar (acil değil)

Sidebar’da **“Yakında”** olanlar ve sonraki fazlar:

**Phase 6b-3 — Bildirimler**
- [ ] Push şablonları
- [ ] Kampanya oluşturma / segment hedefleme
- [ ] Gönderim logu

**Phase 6c — E-posta + AI**
- [ ] Destek ticket kapatınca kullanıcıya e-posta (`resolutionMessage`)
- [ ] E-posta şablonları ve kampanyalar
- [ ] AI & Ayarlar UI (LLM key, model, fallback)

**Phase 6d+ — İleride**
- [ ] SMS kanalı
- [ ] Otomasyonlar (uykuda kullanıcıya nudge)
- [ ] Katalog / provider ops ekranı
- [ ] Import hata debug ekranı
- [ ] Canlı aktivite feed, grafikler, rapor export
- [ ] Feature flags UI

### 8.4 Admin — bilinen dev notları

- Admin **tek başına çalışmaz** — API (`npm run dev:api`, :3000) açık olmalı
- Lokal URL: **http://localhost:5180** (5173 değil)
- Terminalde `npm run dev:admin # yorum` yazma — `#` komutu bozar

### 8.5 Admin ile mobil launch ilişkisi

| Soru | Cevap |
|------|--------|
| Mağazaya çıkmak için admin şart mı? | **Hayır** |
| İlk kullanıcılar gelince admin lazım mı? | **Evet, pratikte** — destek, askıya alma, ticket |
| Ne zaman Aşama 8.1 yapmalı? | API production’a alındığında (Aşama 1 ile birlikte veya hemen sonra) |

---

## Aşama 5 — Google Play

> **Ön koşul:** Aşama 1–4 tamam (veya en azından API canlı + Android build test edildi).

### 5.1 Hesap

- [ ] Google Play Console geliştirici hesabı ($25 tek seferlik)
- [ ] Kimlik / ödeme doğrulaması tamamlandı

### 5.2 Build

- [ ] `eas build --profile production --platform android`
- [ ] `.aab` dosyası indirildi veya EAS Submit ile yüklendi
- [ ] Android signing key yedeklendi (EAS credentials)

### 5.3 Mağaza listesi

- [ ] Uygulama adı, kısa ve uzun açıklama (TR)
- [ ] Ekran görüntüleri (en az 2 telefon)
- [ ] Feature graphic 1024×500
- [ ] Mağaza ikonu 512×512
- [ ] Gizlilik politikası URL: `https://cansy.app/privacy`
- [ ] Destek e-postası: `destek@cansy.app`

### 5.4 Google formları

- [ ] Content rating anketi
- [ ] Data safety formu (hangi veriler toplanıyor)
- [ ] Hedef kitle / yaş grubu

### 5.5 Yayın

- [ ] Internal testing track’e yüklendi ve test edildi
- [ ] Production’a gönderildi
- [ ] İnceleme onaylandı, yayında

---

## Aşama 6 — App Store (iOS)

> **Ön koşul:** Apple Developer Program üyeliği aktif.  
> **Mevcut durum:** Enrollment takılı — Case `20000137720239`, Ryan (Developer Support).

### 6.1 Hesap

- [ ] Apple Developer Program üyeliği aktif ($99/yıl)
- [ ] App Store Connect erişimi var

### 6.2 Build

- [ ] `eas build --profile production --platform ios`
- [ ] TestFlight’a yüklendi
- [ ] Gerçek iPhone’da TestFlight build test edildi

### 6.3 App Store Connect

- [ ] Uygulama kaydı (bundle ID: `com.cansy.app`)
- [ ] Ekran görüntüleri (iPhone boyutları)
- [ ] Açıklama, anahtar kelimeler (TR)
- [ ] Gizlilik politikası URL
- [ ] App Privacy (nutrition labels) formu
- [ ] Export compliance (şifreleme — `ITSAppUsesNonExemptEncryption: false` app.json’da)

### 6.4 Yayın

- [ ] TestFlight beta testi tamam
- [ ] App Review’a gönderildi
- [ ] Onaylandı, yayında

---

## Aşama 7 — Launch sonrası (acil değil)

- [ ] Aşama 8.3 — Admin bildirim kampanyaları, e-posta, AI ayarları
- [ ] Monitoring / uptime alert (API düştüğünde haber)
- [ ] Yedekleme stratejisi (Supabase)
- [ ] Analytics dashboard inceleme (gerçek kullanıcı verisi)

---

## Kod tarafı — zaten bitenler (referans)

> Bunları tekrar yapmana gerek yok; checklist’te sadece production doğrulaması kalır.

| Alan | Durum |
|------|--------|
| Mobil MVP özellikleri (auth, CRUD, import, iptal, skor, tasarruf) | ✅ |
| API MVP endpoint’leri | ✅ |
| Push client + reminder job kodu | ✅ |
| Gizlilik metni (repo) | ✅ |
| EAS project + store asset’leri | ✅ |
| Admin Phase 6a + 6b-2 (kod) | ✅ |
| Admin production deploy + QA | ⏳ → Aşama 8 |

---

## İlgili dosyalar

| Konu | Dosya |
|------|--------|
| Ürün MVP kapsamı | [01-PRODUCT.md](01-PRODUCT.md) |
| Admin spec | [07-ADMIN-PANEL.md](07-ADMIN-PANEL.md) |
| Admin app | `apps/admin/` |
| Oturum notları | [08-PROGRESS.md](08-PROGRESS.md) |
| EAS config | `apps/mobile/eas.json` |
| Env örneği | `.env.example` |
| Store asset kontrolü | `npm run check:store -w @cansy/mobile` |
| Gizlilik HTML | `apps/api/static/privacy.html` |

---

## Notlar

- **Mağaza ≠ sunucu:** Play/App Store sadece uygulamayı dağıtır; veri sunucuda kalır.
- **Önce Aşama 1–4**, sonra 5 (Android) ve 6 (iOS). Apple hesabı çözülene kadar Android ile devam edilebilir.
- Tamamlanan büyük adımları [08-PROGRESS.md](08-PROGRESS.md) dosyasına tarih + kısa özet olarak ekle.
