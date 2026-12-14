import { describe, expect, it } from 'vitest';
import { AbsoluteSpeedCalculator } from '../src/absoluteSpeedCalculator.ts';
import type { Reindeer } from '../src/reindeer.ts';
import { ReindeerImpl } from '../src/reindeerImpl.ts';
import { toComparator } from '../src/speedCalculator.ts';

describe('AbsoluteSpeedCalculator', () => {
  it('should return speed rating as effective speed', () => {
    const dasher = new ReindeerImpl('R-001', 'Dasher', 42.5, false, true);
    expect(AbsoluteSpeedCalculator.getInstance().calculateEffectiveSpeed(dasher)).toBe(42.5);
  });

  it('should sort fastest first with comparator', () => {
    const vixen = new ReindeerImpl('R-001', 'Vixen', 39.8, false, true);
    const comet = new ReindeerImpl('R-002', 'Comet', 44.1, false, true);
    const reindeer: Reindeer[] = [vixen, comet];
    reindeer.sort(toComparator(AbsoluteSpeedCalculator.getInstance()));
    expect(reindeer).toEqual([comet, vixen]);
  });
});
