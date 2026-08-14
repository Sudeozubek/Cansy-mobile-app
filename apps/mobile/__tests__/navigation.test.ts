const mockNavigate = jest.fn();
const mockBack = jest.fn();
const mockReplace = jest.fn();
const mockDismissTo = jest.fn();
const mockCanGoBack = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    navigate: (...args: unknown[]) => mockNavigate(...args),
    back: (...args: unknown[]) => mockBack(...args),
    replace: (...args: unknown[]) => mockReplace(...args),
    dismissTo: (...args: unknown[]) => mockDismissTo(...args),
    canGoBack: () => mockCanGoBack(),
  },
}));

import {
  createTabPopToRootListener,
  leaveSubscriptionDetail,
  normalizeNavigationOrigin,
} from '@/lib/navigation';

describe('normalizeNavigationOrigin', () => {
  it('returns the first value when origin is an array', () => {
    expect(normalizeNavigationOrigin(['home', 'home'])).toBe('home');
  });

  it('ignores unknown origins', () => {
    expect(normalizeNavigationOrigin('unknown')).toBeUndefined();
  });
});

describe('leaveSubscriptionDetail', () => {
  beforeEach(() => {
    mockBack.mockClear();
    mockReplace.mockClear();
    mockDismissTo.mockClear();
    mockCanGoBack.mockReset();
    mockCanGoBack.mockReturnValue(false);
  });

  it('goes back when history exists', () => {
    mockCanGoBack.mockReturnValue(true);
    leaveSubscriptionDetail('home');
    expect(mockBack).toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });

  it('replaces to home when there is no history', () => {
    leaveSubscriptionDetail('home');
    expect(mockReplace).toHaveBeenCalledWith('/(tabs)/home');
  });
});

describe('createTabPopToRootListener', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('pops to root when the tab is already focused', () => {
    const preventDefault = jest.fn();
    const listener = createTabPopToRootListener('/(tabs)/subscriptions');

    listener({ navigation: { isFocused: () => true } } as never).tabPress({
      preventDefault,
    } as never);

    expect(preventDefault).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith('/(tabs)/subscriptions');
  });

  it('does nothing when another tab is focused', () => {
    const preventDefault = jest.fn();
    const listener = createTabPopToRootListener('/(tabs)/subscriptions');

    listener({ navigation: { isFocused: () => false } } as never).tabPress({
      preventDefault,
    } as never);

    expect(preventDefault).not.toHaveBeenCalled();
    expect(mockNavigate).not.toHaveBeenCalled();
  });
});
