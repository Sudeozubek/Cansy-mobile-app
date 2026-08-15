import * as SecureStore from 'expo-secure-store';
import { create } from 'zustand';
import { useAuthStore } from '@/store/auth-store';
import {
  createInitialTourState,
  parseProductTourState,
  PRODUCT_TOUR_STORAGE_KEY,
  serializeProductTourState,
} from '@/lib/product-tour/persistence';
import { clampTourStep } from '@/lib/product-tour/persistence';
import type { ProductTourPersistedState } from '@/lib/product-tour/types';

type ProductTourStoreState = ProductTourPersistedState & {
  isHydrated: boolean;
  isOverlayVisible: boolean;
  isResumeSheetVisible: boolean;
  isHomeReady: boolean;
  hydrate: () => Promise<void>;
  setHomeReady: (ready: boolean) => void;
  markEligibleForNewUser: () => Promise<void>;
  reconcileForUser: (userId: string) => Promise<void>;
  requestReplay: () => Promise<void>;
  openOverlay: () => void;
  closeOverlay: () => void;
  showResumeSheet: () => void;
  hideResumeSheet: () => void;
  persist: (patch: Partial<ProductTourPersistedState>) => Promise<void>;
  startTour: () => Promise<void>;
  continueTour: () => Promise<void>;
  restartTour: () => Promise<void>;
  nextStep: () => Promise<void>;
  previousStep: () => Promise<void>;
  skipTour: () => Promise<void>;
  completeTour: () => Promise<void>;
};

async function persistState(state: ProductTourPersistedState): Promise<void> {
  await SecureStore.setItemAsync(PRODUCT_TOUR_STORAGE_KEY, serializeProductTourState(state));
}

function createProductTourStore() {
  return create<ProductTourStoreState>((set, get) => ({
    ...createInitialTourState(),
    isHydrated: false,
    isOverlayVisible: false,
    isResumeSheetVisible: false,
    isHomeReady: false,

    setHomeReady: (ready) => set({ isHomeReady: ready }),

    hydrate: async () => {
      const raw = await SecureStore.getItemAsync(PRODUCT_TOUR_STORAGE_KEY);
      const parsed = parseProductTourState(raw);
      set({ ...parsed, isHydrated: true });
    },

    persist: async (patch) => {
      const next: ProductTourPersistedState = {
        userId: patch.userId !== undefined ? patch.userId : get().userId,
        status: patch.status ?? get().status,
        step: clampTourStep(patch.step ?? get().step),
        eligible: patch.eligible ?? get().eligible,
        updatedAt: patch.updatedAt ?? new Date().toISOString(),
      };
      await persistState(next);
      set(next);
    },

    markEligibleForNewUser: async () => {
      const userId = useAuthStore.getState().user?.id ?? null;
      await get().persist({
        userId,
        status: 'not_started',
        step: 0,
        eligible: true,
      });
    },

    reconcileForUser: async (userId) => {
      const current = get();
      if (current.userId && current.userId !== userId) {
        const reset = createInitialTourState();
        reset.userId = userId;
        await persistState(reset);
        set({
          ...reset,
          isOverlayVisible: false,
          isResumeSheetVisible: false,
        });
        return;
      }
      if (!current.userId) {
        await get().persist({ userId });
      }
    },

    requestReplay: async () => {
      const userId = useAuthStore.getState().user?.id ?? get().userId;
      await get().persist({
        userId,
        status: 'not_started',
        step: 0,
        eligible: true,
      });
      set({ isResumeSheetVisible: false });
    },

    openOverlay: () => set({ isOverlayVisible: true }),
    closeOverlay: () => set({ isOverlayVisible: false }),
    showResumeSheet: () => set({ isResumeSheetVisible: true }),
    hideResumeSheet: () => set({ isResumeSheetVisible: false }),

    startTour: async () => {
      await get().persist({ status: 'in_progress', step: 0 });
      set({ isOverlayVisible: true, isResumeSheetVisible: false });
    },

    continueTour: async () => {
      await get().persist({ status: 'in_progress' });
      set({ isOverlayVisible: true, isResumeSheetVisible: false });
    },

    restartTour: async () => {
      await get().persist({ status: 'in_progress', step: 0 });
      set({ isOverlayVisible: true, isResumeSheetVisible: false });
    },

    nextStep: async () => {
      const next = clampTourStep(get().step + 1);
      await get().persist({ step: next });
    },

    previousStep: async () => {
      const previous = clampTourStep(get().step - 1);
      await get().persist({ step: previous });
    },

    skipTour: async () => {
      await get().persist({ status: 'skipped' });
      set({ isOverlayVisible: false, isResumeSheetVisible: false });
    },

    completeTour: async () => {
      await get().persist({ status: 'completed' });
      set({ isOverlayVisible: false, isResumeSheetVisible: false });
    },
  }));
}

export const useProductTourStore = createProductTourStore();
