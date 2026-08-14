import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';
import { useThemedStyles } from '@/lib/use-theme';

const TIMELINE_WIDTH = 16;
const DOT_SIZE = 8;
const LINE_WIDTH = 2;

type RenewalTimelineRowProps = {
  isFirst: boolean;
  isLast: boolean;
  urgent?: boolean;
  onPress: () => void;
  children: ReactNode;
};

export function RenewalTimelineRow({
  isFirst,
  isLast,
  urgent = false,
  onPress,
  children,
}: RenewalTimelineRowProps) {
  const styles = useThemedStyles((c) => ({
    row: {
      flexDirection: 'row',
      alignItems: 'stretch',
    },
    timelineCol: {
      width: TIMELINE_WIDTH,
      alignItems: 'center',
    },
    line: {
      flex: 1,
      width: LINE_WIDTH,
      backgroundColor: c.lavenderSoft,
      minHeight: 0,
    },
    lineHidden: {
      backgroundColor: 'transparent',
    },
    dot: {
      width: DOT_SIZE,
      height: DOT_SIZE,
      borderRadius: DOT_SIZE / 2,
      backgroundColor: c.lavender,
      flexShrink: 0,
    },
    dotUrgent: {
      backgroundColor: c.warning,
    },
    content: {
      flex: 1,
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: 14,
      paddingRight: 4,
      gap: 12,
    },
    contentDivider: {
      borderBottomWidth: 1,
      borderBottomColor: c.border,
    },
  }));

  return (
    <Pressable onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.timelineCol}>
          <View style={[styles.line, isFirst && styles.lineHidden]} />
          <View style={[styles.dot, urgent && styles.dotUrgent]} />
          <View style={[styles.line, isLast && styles.lineHidden]} />
        </View>
        <View style={[styles.content, !isLast && styles.contentDivider]}>{children}</View>
      </View>
    </Pressable>
  );
}
