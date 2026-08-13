import { describe, expect, it } from 'vitest';
import {
  appIconLogo,
  getCatalogLogoUrl,
  getProviderBrand,
  getProviderTileStyle,
  resolveProviderLogoUrls,
} from './provider-brands.js';

describe('provider-brands', () => {
  it('returns distinct tile colors per brand', () => {
    expect(getProviderTileStyle('netflix').backgroundColor).toBe('#000000');
    expect(getProviderTileStyle('youtube-premium').logoFit).toBe('fill');
    expect(getProviderTileStyle('canva-pro').logoFit).toBe('fill');
  });

  it('uses faviconV2 for app icon logos', () => {
    expect(appIconLogo('https://chat.openai.com')).toContain('gstatic.com/faviconV2');
    const urls = resolveProviderLogoUrls('chatgpt-plus', null);
    expect(urls.primary).toContain('gstatic.com/faviconV2');
  });

  it('uses full-bleed exxen favicon', () => {
    const brand = getProviderBrand('exxen');
    expect(brand?.logoUrl).toContain('exxen.com/favicon.ico');
    expect(brand?.logoFit).toBe('fill');
  });

  it('falls back to stored logoUrl for unknown providers', () => {
    const urls = resolveProviderLogoUrls(null, 'https://example.com/logo.png');
    expect(urls.primary).toBe('https://example.com/logo.png');
  });

  it('exposes catalog logo url helper', () => {
    expect(getCatalogLogoUrl('disney-plus')).toContain('gstatic.com/faviconV2');
  });
});
