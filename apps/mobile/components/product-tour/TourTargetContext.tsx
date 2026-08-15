import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from 'react';
import type { NativeScrollEvent, NativeSyntheticEvent, ScrollView, View as RNView } from 'react-native';
import { View } from 'react-native';
import { computeScrollOffsetForTarget } from '@/lib/product-tour/scroll-math';
import type { LayoutRect, TourStepId } from '@/lib/product-tour/types';

type TargetRef = RefObject<RNView | null>;

type ContentOffset = { y: number; height: number };

type TourTargetRegistry = {
  registerTarget: (id: TourStepId, ref: TargetRef) => void;
  unregisterTarget: (id: TourStepId) => void;
  measureTarget: (id: TourStepId) => Promise<LayoutRect | null>;
  registerScrollView: (ref: RefObject<ScrollView | null>) => void;
  registerContentOffset: (id: TourStepId, offset: ContentOffset) => void;
  onHomeScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  resetHomeScroll: () => Promise<void>;
  scrollToContentOffset: (id: TourStepId) => Promise<void>;
  scrollToTarget: (id: TourStepId) => Promise<void>;
};

const SCROLL_SETTLE_MS = 320;

const TourTargetContext = createContext<TourTargetRegistry | null>(null);

function measureNodeInWindow(node: RNView): Promise<LayoutRect | null> {
  return new Promise((resolve) => {
    node.measureInWindow((x, y, width, height) => {
      if (width <= 0 || height <= 0) {
        resolve(null);
        return;
      }
      resolve({ x, y, width, height });
    });
  });
}

export function TourTargetProvider({ children }: { children: ReactNode }) {
  const targetsRef = useRef<Partial<Record<TourStepId, TargetRef>>>({});
  const scrollRef = useRef<ScrollView | null>(null);
  const scrollOffsetYRef = useRef(0);
  const contentOffsetsRef = useRef<Partial<Record<TourStepId, ContentOffset>>>({});

  const registerTarget = useCallback((id: TourStepId, ref: TargetRef) => {
    targetsRef.current[id] = ref;
  }, []);

  const unregisterTarget = useCallback((id: TourStepId) => {
    delete targetsRef.current[id];
  }, []);

  const measureTarget = useCallback(async (id: TourStepId): Promise<LayoutRect | null> => {
    const node = targetsRef.current[id]?.current;
    if (!node) {
      return null;
    }
    return measureNodeInWindow(node);
  }, []);

  const registerScrollView = useCallback((ref: RefObject<ScrollView | null>) => {
    scrollRef.current = ref.current;
  }, []);

  const registerContentOffset = useCallback((id: TourStepId, offset: ContentOffset) => {
    contentOffsetsRef.current[id] = offset;
  }, []);

  const onHomeScroll = useCallback((event: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollOffsetYRef.current = event.nativeEvent.contentOffset.y;
  }, []);

  const resetHomeScroll = useCallback(async (): Promise<void> => {
    const scrollView = scrollRef.current;
    if (!scrollView) {
      scrollOffsetYRef.current = 0;
      return;
    }
    scrollView.scrollTo({ y: 0, animated: false });
    scrollOffsetYRef.current = 0;
    await new Promise((resolve) => setTimeout(resolve, 48));
  }, []);

  const scrollToContentOffset = useCallback(async (id: TourStepId): Promise<void> => {
    const scrollView = scrollRef.current;
    const layout = contentOffsetsRef.current[id];
    if (!scrollView || !layout) {
      return;
    }

    const topMargin = 108;
    const targetY = Math.max(0, layout.y - topMargin);

    await new Promise<void>((resolve) => {
      scrollView.scrollTo({ y: targetY, animated: false });
      scrollOffsetYRef.current = targetY;
      setTimeout(resolve, 64);
    });
  }, []);

  const scrollToTarget = useCallback(async (id: TourStepId): Promise<void> => {
    const scrollView = scrollRef.current;
    const targetNode = targetsRef.current[id]?.current;
    if (!scrollView || !targetNode) {
      return;
    }

    const targetRect = await measureNodeInWindow(targetNode);
    if (!targetRect) {
      return;
    }

    await new Promise<void>((resolve) => {
      (scrollView as unknown as RNView).measureInWindow(
        (_x: number, scrollY: number, _width: number, scrollHeight: number) => {
        const scrollViewportRect: LayoutRect = {
          x: 0,
          y: scrollY,
          width: _width,
          height: scrollHeight,
        };

        const nextOffset = computeScrollOffsetForTarget({
          targetRect,
          scrollViewportRect,
          currentOffsetY: scrollOffsetYRef.current,
        });

        if (nextOffset !== scrollOffsetYRef.current) {
          scrollView.scrollTo({ y: nextOffset, animated: true });
          scrollOffsetYRef.current = nextOffset;
          setTimeout(resolve, SCROLL_SETTLE_MS);
          return;
        }

        resolve();
      },
      );
    });
  }, []);

  const value = useMemo(
    () => ({
      registerTarget,
      unregisterTarget,
      measureTarget,
      registerScrollView,
      registerContentOffset,
      onHomeScroll,
      resetHomeScroll,
      scrollToContentOffset,
      scrollToTarget,
    }),
    [
      measureTarget,
      onHomeScroll,
      registerContentOffset,
      registerScrollView,
      registerTarget,
      resetHomeScroll,
      scrollToContentOffset,
      scrollToTarget,
      unregisterTarget,
    ],
  );

  return <TourTargetContext.Provider value={value}>{children}</TourTargetContext.Provider>;
}

export function useTourTargets(): TourTargetRegistry {
  const context = useContext(TourTargetContext);
  if (!context) {
    throw new Error('useTourTargets must be used within TourTargetProvider');
  }
  return context;
}

type TourTargetProps = {
  id: TourStepId;
  children: ReactNode;
  style?: object;
};

export function TourTarget({ id, children, style }: TourTargetProps) {
  const ref = useRef<RNView>(null);
  const { registerTarget, unregisterTarget } = useTourTargets();

  useEffect(() => {
    registerTarget(id, ref);
    return () => unregisterTarget(id);
  }, [id, registerTarget, unregisterTarget]);

  return (
    <View ref={ref} collapsable={false} style={style}>
      {children}
    </View>
  );
}
