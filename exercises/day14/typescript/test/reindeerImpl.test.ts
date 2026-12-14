import { describe, expect, it } from 'vitest';
import { ReindeerImpl } from '../src/reindeerImpl.ts';

describe('ReindeerImpl', () => {
  it('should return identifier', () => {
    const reindeer = new ReindeerImpl('R-001', 'Dasher', 42.5, true, true);
    expect(reindeer.identifier).toBe('R-001');
    expect(reindeer.name).toBe('Dasher');
    expect(reindeer.speedRating).toBe(42.5);
		expect(reindeer.isLeadReindeer).toBe(true);
		expect(reindeer.isFitForDuty).toBe(true);
  });

  it('should reject blank name', () => {
    expect(() => new ReindeerImpl('R-001', '  ', 42.5, false, true)).toThrow(RangeError);
  });

  it('should reject zero speed', () => {
    expect(() => new ReindeerImpl('R-001', 'Dasher', 0, false, true)).toThrow(RangeError);
  });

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

  it('should format toString', () => {
    const reindeer = new ReindeerImpl('R-001', 'Dasher', 42.5, false, true);
    expect(reindeer.toString().startsWith('Reindeer[id=R-001, name=Dasher')).toBe(true);
  });
});
