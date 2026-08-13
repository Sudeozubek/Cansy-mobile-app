/**
 * Catalog provider brand tiles — single source of truth for API seed + mobile UI.
 * Uses Google faviconV2 (256px PNG). RN cannot render SVG.
 */

export type ProviderLogoFit = 'fill' | 'mark';

export interface ProviderBrand {
  domain: string;
  /** Page URL for faviconV2 lookup (can differ from domain root). */
  siteUrl: string;
  backgroundColor: string;
  logoScale: number;
  logoFit: ProviderLogoFit;
  borderColor?: string;
  fallbackLetterColor: string;
  logoUrl: string;
  logoFallbackUrl: string;
}

/** High-res square app icon via Google faviconV2. */
export function appIconLogo(siteUrl: string): string {
  const encoded = encodeURIComponent(siteUrl);
  return `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encoded}&size=256`;
}

export function faviconLogo(domain: string): string {
  return appIconLogo(`https://${domain}`);
}

function brand(
  domain: string,
  tile: {
    siteUrl?: string;
    backgroundColor: string;
    logoScale: number;
    logoFit: ProviderLogoFit;
    borderColor?: string;
    fallbackLetterColor: string;
    logoUrl?: string;
    logoFallbackUrl?: string;
  },
): ProviderBrand {
  const siteUrl = tile.siteUrl ?? `https://${domain}`;
  const logoUrl = tile.logoUrl ?? appIconLogo(siteUrl);
  return {
    domain,
    siteUrl,
    backgroundColor: tile.backgroundColor,
    logoScale: tile.logoScale,
    logoFit: tile.logoFit,
    borderColor: tile.borderColor,
    fallbackLetterColor: tile.fallbackLetterColor,
    logoUrl,
    logoFallbackUrl: tile.logoFallbackUrl ?? faviconLogo(domain),
  };
}

/** Authentic per-brand tile presentation (mockup v4 + real app icons). */
export const PROVIDER_BRANDS: Record<string, ProviderBrand> = {
  netflix: brand('netflix.com', {
    backgroundColor: '#000000',
    logoScale: 0.68,
    logoFit: 'mark',
    fallbackLetterColor: '#E50914',
  }),
  spotify: brand('spotify.com', {
    backgroundColor: '#000000',
    logoScale: 0.64,
    logoFit: 'mark',
    fallbackLetterColor: '#1DB954',
  }),
  'youtube-premium': brand('youtube.com', {
    backgroundColor: '#FFFFFF',
    logoScale: 1,
    logoFit: 'fill',
    borderColor: 'rgba(0,0,0,0.08)',
    fallbackLetterColor: '#FF0000',
  }),
  'disney-plus': brand('disneyplus.com', {
    siteUrl: 'https://www.disneyplus.com',
    backgroundColor: '#040714',
    logoScale: 1,
    logoFit: 'fill',
    fallbackLetterColor: '#FFFFFF',
  }),
  'chatgpt-plus': brand('openai.com', {
    siteUrl: 'https://chat.openai.com',
    backgroundColor: '#000000',
    logoScale: 1,
    logoFit: 'fill',
    fallbackLetterColor: '#FFFFFF',
  }),
  'canva-pro': brand('canva.com', {
    siteUrl: 'https://www.canva.com',
    backgroundColor: '#00C4CC',
    logoScale: 1,
    logoFit: 'fill',
    fallbackLetterColor: '#FFFFFF',
  }),
  'icloud-plus': brand('icloud.com', {
    siteUrl: 'https://www.icloud.com',
    backgroundColor: '#F5F5F7',
    logoScale: 1,
    logoFit: 'fill',
    borderColor: 'rgba(0,0,0,0.06)',
    fallbackLetterColor: '#007AFF',
  }),
  'microsoft-365': brand('microsoft.com', {
    backgroundColor: '#FFFFFF',
    logoScale: 0.78,
    logoFit: 'mark',
    borderColor: 'rgba(0,0,0,0.08)',
    fallbackLetterColor: '#0078D4',
  }),
  notion: brand('notion.so', {
    backgroundColor: '#FFFFFF',
    logoScale: 0.62,
    logoFit: 'mark',
    borderColor: 'rgba(0,0,0,0.08)',
    fallbackLetterColor: '#000000',
  }),
  exxen: brand('exxen.com', {
    siteUrl: 'https://www.exxen.com',
    backgroundColor: '#FF5A00',
    logoScale: 1,
    logoFit: 'fill',
    logoUrl: 'https://www.exxen.com/favicon.ico',
    logoFallbackUrl: appIconLogo('https://www.exxen.com/tr'),
    fallbackLetterColor: '#FFFFFF',
  }),
};

export const DEFAULT_PROVIDER_BRAND: ProviderBrand = {
  domain: '',
  siteUrl: '',
  backgroundColor: '#F3F4F6',
  logoScale: 0.72,
  logoFit: 'mark',
  borderColor: 'rgba(99,102,241,0.12)',
  fallbackLetterColor: '#4F46E5',
  logoUrl: '',
  logoFallbackUrl: '',
};

export function getProviderBrand(slug: string | null | undefined): ProviderBrand | null {
  if (!slug) return null;
  return PROVIDER_BRANDS[slug] ?? null;
}

export function getCatalogLogoUrl(slug: string): string {
  return getProviderBrand(slug)?.logoUrl ?? faviconLogo(slug);
}

export interface ProviderTileStyle {
  backgroundColor: string;
  logoScale: number;
  logoFit: ProviderLogoFit;
  borderColor?: string;
  fallbackLetterColor: string;
}

export function getProviderTileStyle(slug: string | null | undefined): ProviderTileStyle {
  const known = getProviderBrand(slug);
  if (!known) {
    return {
      backgroundColor: DEFAULT_PROVIDER_BRAND.backgroundColor,
      logoScale: DEFAULT_PROVIDER_BRAND.logoScale,
      logoFit: DEFAULT_PROVIDER_BRAND.logoFit,
      borderColor: DEFAULT_PROVIDER_BRAND.borderColor,
      fallbackLetterColor: DEFAULT_PROVIDER_BRAND.fallbackLetterColor,
    };
  }
  return {
    backgroundColor: known.backgroundColor,
    logoScale: known.logoScale,
    logoFit: known.logoFit,
    borderColor: known.borderColor,
    fallbackLetterColor: known.fallbackLetterColor,
  };
}

export function resolveProviderLogoUrls(
  slug: string | null | undefined,
  logoUrl: string | null | undefined,
): { primary: string | null; fallback: string | null } {
  const known = getProviderBrand(slug);
  if (known) {
    return { primary: known.logoUrl, fallback: known.logoFallbackUrl };
  }
  const primary = logoUrl?.trim() ? logoUrl : null;
  return { primary, fallback: primary };
}
