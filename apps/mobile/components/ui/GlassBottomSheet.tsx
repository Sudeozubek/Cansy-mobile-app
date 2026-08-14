import { BlurView } from 'expo-blur';
import { Modal, Pressable, StyleSheet, View, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { radius } from '@/lib/theme';
import { SHEET_BOTTOM_PADDING } from '@/lib/tab-bar';
import { useTheme } from '@/lib/use-theme';

interface GlassBottomSheetProps {
  visible: boolean;
  onClose: () => void;
  children: React.ReactNode;
  /** Accessibility label for backdrop dismiss. */
  dismissLabel?: string;
  contentStyle?: ViewProps['style'];
}

export function GlassBottomSheet({
  visible,
  onClose,
  children,
  dismissLabel = 'Kapat',
  contentStyle,
}: GlassBottomSheetProps) {
  const insets = useSafeAreaInsets();
  const bottomPadding = insets.bottom + SHEET_BOTTOM_PADDING + 8;
  const { colors, glass, isDark, scheme } = useTheme();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <View style={styles.overlay}>
        <View style={[styles.root, { backgroundColor: colors.overlayScrim }]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={onClose}
            accessibilityLabel={dismissLabel}
          />
          <View
            style={[
              styles.sheet,
              {
                borderColor: glass.borderColor,
              },
            ]}
          >
            <BlurView intensity={isDark ? 36 : 28} tint={scheme} style={StyleSheet.absoluteFill} />
            <View
              style={[
                styles.sheetInner,
                {
                  backgroundColor: glass.backgroundColor,
                  borderColor: glass.borderColor,
                  paddingBottom: bottomPadding,
                },
                contentStyle,
              ]}
            >
              <View style={[styles.handle, { backgroundColor: colors.inkTertiary }]} />
              {children}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  root: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  sheet: {
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    borderWidth: 1,
    borderBottomWidth: 0,
    overflow: 'hidden',
  },
  sheetInner: {
    paddingHorizontal: 20,
    paddingTop: 8,
    gap: 12,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
  },
  handle: {
    alignSelf: 'center',
    width: 36,
    height: 4,
    borderRadius: 2,
    opacity: 0.35,
    marginBottom: 4,
  },
});
