import { describe, expect, it } from 'vitest';
import type { Reindeer } from '../src/reindeer.ts';
import { ReindeerFactory } from '../src/reindeerFactory.ts';

describe('ReindeerFactory', () => {
  it('should create standard team of nine', () => {
    const team = ReindeerFactory.createStandardTeam();
    expect(team).toHaveLength(9);
    expect(team.some((r) => r.name === 'Rudolph')).toBe(true);
  });

  it('should create unmodifiable standard team', () => {
    const team = ReindeerFactory.createStandardTeam();
    expect(() => (team as Reindeer[]).push(team[0])).toThrow(TypeError);
  });
});
