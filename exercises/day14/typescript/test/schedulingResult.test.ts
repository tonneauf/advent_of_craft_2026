import { describe, expect, it } from 'vitest';
import type { Reindeer } from '../src/reindeer.ts';
import { ReindeerImpl } from '../src/reindeerImpl.ts';
import { ReindeerSchedulingError } from '../src/reindeerSchedulingError.ts';
import { SchedulingResult } from '../src/schedulingResult.ts';

describe('SchedulingResult', () => {
  const dasher: Reindeer = new ReindeerImpl('R-001', 'Dasher', 42.5, false, true);

  it('should be successful when created with success', () => {
    expect(SchedulingResult.success([dasher]).isSuccess).toBe(true);
  });

  it('should not be successful when created with failure', () => {
    const result = SchedulingResult.failure('boom');
    expect(result.isSuccess).toBe(false);
    expect(result.errorMessage).toBe('boom');
    expect(() => result.getFormationOrThrow()).toThrow(ReindeerSchedulingError);
  });

  it('should return formation or throw when successful', () => {
    expect(SchedulingResult.success([dasher]).getFormationOrThrow()).toEqual([dasher]);
  });

  it('should format success toString', () => {
    expect(SchedulingResult.success([dasher]).toString()).toBe('SchedulingResult[SUCCESS, formation=1 reindeer]');
  });
});
