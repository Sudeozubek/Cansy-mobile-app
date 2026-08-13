import { useEffect, useState } from 'react';
import { Image, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { getProviderTileStyle, resolveProviderLogoUrls } from '@/lib/provider-logos';
import { typography } from '@/lib/theme';
import { useThemedStyles } from '@/lib/use-theme';

export interface ProviderLogoProps {
  name: string;
  slug?: string | null;
  logoUrl?: string | null;
  size?: number;
  /** Reduced emphasis for cancelled / inactive rows */
  muted?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Brand-authentic logo tile — fill (full app icon) or mark (logo on brand tile).
 */
export function ProviderLogo({
  name,
  slug,
  logoUrl,
  size = 48,
  muted = false,
  style,
}: ProviderLogoProps) {
  const { primary, fallback } = resolveProviderLogoUrls(slug, logoUrl);
  const [uri, setUri] = useState(primary);
  const tile = getProviderTileStyle(slug);
  const radius = Math.round(size * 0.27);
  const fillsTile = tile.logoFit === 'fill';
  const imageSize = fillsTile ? size : size * tile.logoScale;

  useEffect(() => {
    setUri(resolveProviderLogoUrls(slug, logoUrl).primary);
  }, [slug, logoUrl]);

  const styles = useThemedStyles(() => ({
    root: {
      width: size,
      height: size,
      borderRadius: radius,
      backgroundColor: tile.backgroundColor,
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      opacity: muted ? 0.5 : 1,
      borderWidth: !fillsTile && tile.borderColor ? 1 : 0,
      borderColor: tile.borderColor ?? 'transparent',
    },
    image: {
      width: imageSize,
      height: imageSize,
    },
    fallback: {
      fontSize: Math.max(typography.caption.fontSize, size * 0.36),
      fontWeight: '700',
      color: tile.fallbackLetterColor,
    },
  }));

  const showImage = Boolean(uri) && uri !== 'failed';

  const handleImageError = () => {
    if (uri && fallback && uri !== fallback) {
      setUri(fallback);
      return;
    }
    setUri('failed');
  };

  return (
    <View style={[styles.root, style]}>
      {showImage ? (
        <Image
          source={{ uri: uri ?? undefined }}
          style={styles.image}
          resizeMode={fillsTile ? 'cover' : 'contain'}
          accessibilityIgnoresInvertColors
          onError={handleImageError}
        />
      ) : (
        <Text style={styles.fallback}>{name.slice(0, 1).toUpperCase()}</Text>
      )}
    </View>
  );
}

/** @deprecated Use ProviderLogo */
export const ProviderLogoTile = ProviderLogo;

/** @deprecated Use ProviderLogo */
export const ProviderAvatar = ProviderLogo;
