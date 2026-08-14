const mockNavigate = jest.fn();

jest.mock('expo-router', () => ({
  router: {
    navigate: (...args: unknown[]) => mockNavigate(...args),
  },
}));

import { createTabPopToRootListener } from '@/lib/navigation';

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
