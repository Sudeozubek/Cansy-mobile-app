import { getCansyScoreBand } from '@cansy/domain';

describe('domain integration', () => {
  it('exposes score bands for UI', () => {
    expect(getCansyScoreBand(85)).toBe('good');
    expect(getCansyScoreBand(40)).toBe('attention');
  });
});
