import { AbsoluteSpeedCalculator } from './absoluteSpeedCalculator.ts';
import type { Reindeer } from './reindeer.ts';
import type { SleighPositionAssigner } from './sleighPositionAssigner.ts';
import { SleighCapacityError } from './sleighCapacityError.ts';
import { type SpeedCalculator, toComparator } from './speedCalculator.ts';

const MIN_TEAM_SIZE = 2;
const MAX_TEAM_SIZE = 9;

/**
 * Default implementation of {@link SleighPositionAssigner}.
 *
 * Assigns positions based on speed rating (fastest first), with the
 * lead reindeer (Rudolph) always in position 0.
 *
 * @author Christmas Town Engineering Team
 * @since 1.0.0
 */
export class DefaultSleighPositionAssigner implements SleighPositionAssigner {

  assignPositions(reindeer: readonly Reindeer[] | null): readonly Reindeer[] {
    if (reindeer == null) {
      throw new SleighCapacityError('Reindeer list must not be null');
    }
    if (reindeer.length < MIN_TEAM_SIZE || reindeer.length > MAX_TEAM_SIZE) {
      throw new SleighCapacityError(
        `Team size must be between ${MIN_TEAM_SIZE} and ${MAX_TEAM_SIZE}, got: ${reindeer.length}`,
      );
    }

    const fitReindeer = reindeer.filter((r) => r.isFitForDuty);

    if (fitReindeer.length < MIN_TEAM_SIZE) {
      throw new SleighCapacityError(`Not enough fit reindeer for duty, got: ${fitReindeer.length}`);
    }

    const sorted = [...fitReindeer].sort((a, b) => this.compareSpeed(a, b));

    const result: Reindeer[] = [];
    const lead = sorted.find((r) => r.isLeadReindeer) ?? sorted[0];

    result.push(lead);
    for (const r of sorted) {
      if (!r.equals(lead) && result.length < MAX_TEAM_SIZE) {
        result.push(r);
      }
    }

    return Object.freeze(result);
  }

	compareSpeed(a: Reindeer, b: Reindeer): number {
  	return b.speedRating - a.speedRating;
	};
}
