import { describe, expect, it } from 'vitest';
import { ReindeerImpl } from '../src/reindeerImpl.ts';

describe('ReindeerImpl', () => {
  it('should be equal when identifiers are equal', () => {
    const first = new ReindeerImpl('R-001', 'Dasher', 42.5, false, true);
    const second = new ReindeerImpl('R-001', 'Dancer', 41.0, false, true);
    expect(first.equals(second)).toBe(true);
  });

  it('should not be equal when identifiers differ', () => {
    const first = new ReindeerImpl('R-001', 'Dasher', 42.5, false, true);
    const second = new ReindeerImpl('R-002', 'Dasher', 42.5, false, true);
    expect(first.equals(second)).toBe(false);
  });
});
