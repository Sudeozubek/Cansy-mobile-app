import type { BottomTabBarButtonProps } from '@react-navigation/bottom-tabs';
import { useEffect, useRef } from 'react';
import { Pressable, View } from 'react-native';
import { useTourTargets } from '@/components/product-tour/TourTargetContext';
import type { TourStepId } from '@/lib/product-tour/types';

type TourTabBarButtonProps = BottomTabBarButtonProps & {
  tourTargetId?: TourStepId;
};

export function TourTabBarButton({
  tourTargetId,
  children,
  onPress,
  onLongPress,
  accessibilityLabel,
  accessibilityState,
  style,
  testID,
}: TourTabBarButtonProps) {
  const ref = useRef<View>(null);
  const { registerTarget, unregisterTarget } = useTourTargets();

  useEffect(() => {
    if (!tourTargetId) {
      return;
    }
    registerTarget(tourTargetId, ref);
    return () => unregisterTarget(tourTargetId);
  }, [registerTarget, tourTargetId, unregisterTarget]);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
      onPress={onPress}
      onLongPress={onLongPress}
      style={style}
    >
      <View ref={tourTargetId ? ref : undefined} collapsable={false}>
        {children}
      </View>
    </Pressable>
  );
}
