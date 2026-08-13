export const tr = {
  common: {
    appName: 'cansy',
    motto: 'Cancel before you pay',
    continue: 'Devam',
    start: 'Başla',
    skip: 'Atla',
    save: 'Kaydet',
    cancel: 'Vazgeç',
    loading: 'Yükleniyor…',
  },
  auth: {
    loginTab: 'Giriş Yap',
    registerTab: 'Kayıt Ol',
    email: 'E-posta',
    password: 'Şifre',
    displayName: 'Adın',
    login: 'Giriş Yap',
    register: 'Hesap Oluştur',
    trustLine: 'Bankanı bağlamana gerek yok.',
    logout: 'Çıkış Yap',
  },
  onboarding: {
    slide1Title: 'Aboneliklerini tek yerden yönet.',
    slide1Body: 'Bankanı bağlamana gerek yok. Verilerin senin kontrolünde.',
    slide2Title: 'Yenilemeden önce haberdar ol.',
    slide2Body: '3 gün önce bildirim al, sürpriz ödemelerden kaçın.',
    slide3Title: 'Gereksiz ödemeleri durdur.',
    slide3Body: 'Ne kadar kurtardığını gör, kontrol sende kalsın.',
  },
  tabs: {
    home: 'Ana Sayfa',
    subscriptions: 'Abonelikler',
    add: 'Ekle',
    savings: 'Tasarruf',
    settings: 'Ayarlar',
  },
  home: {
    greeting: 'Merhaba',
    monthlyLabel: 'aylık abonelik',
    phase1Placeholder: 'Phase 1 — Dashboard yakında',
  },
} as const;

export type TranslationKey = typeof tr;
