import { describe, expect, it } from 'vitest';
import { ReindeerBuilder } from '../src/reindeerBuilder.ts';
import { ReindeerSchedulingError } from '../src/reindeerSchedulingError.ts';

describe('ReindeerBuilder', () => {
  it('should build reindeer', () => {
    const reindeer = ReindeerBuilder.aReindeer()
      .withIdentifier('R-001').withName('Dasher').withSpeedRating(42.5).build();
    expect(reindeer).toEqual({
			identifier: 'R-001',
			name: 'Dasher',
			speedRating: 42.5,
			isLeadReindeer: false,
			isFitForDuty: true,
		});
  });

  it('should mark as lead reindeer', () => {
    const reindeer = ReindeerBuilder.aReindeer()
      .withIdentifier('R-001').withName('Rudolph').withSpeedRating(55.0).asLeadReindeer().build();
    expect(reindeer.isLeadReindeer).toBe(true);
  });

  it('should mark as unfit for duty', () => {
    const reindeer = ReindeerBuilder.aReindeer()
      .withIdentifier('R-001').withName('Dasher').withSpeedRating(42.5).unfitForDuty().build();
    expect(reindeer.isFitForDuty).toBe(false);
  });

  it.each([
		{ description: 'name is missing', name: null },
		{ description: 'name is blank', name: '  ' },
	])('should wrap validation error when $description', ({ name }) => {
    const builder = ReindeerBuilder.aReindeer().withIdentifier('R-001').withName(name).withSpeedRating(42.5);
    expect(() => builder.build()).toThrow(ReindeerSchedulingError);
  });

  it('should reject zero speed', () => {
    const builder = ReindeerBuilder.aReindeer().withIdentifier('R-001').withName('Dasher').withSpeedRating(0);
    expect(() => builder.build()).toThrow(ReindeerSchedulingError);
  });
});
