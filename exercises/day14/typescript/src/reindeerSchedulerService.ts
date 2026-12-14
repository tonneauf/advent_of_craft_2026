import { debuglog } from 'node:util';
import { DefaultSleighPositionAssigner } from './defaultSleighPositionAssigner.ts';
import type { Reindeer } from './reindeer.ts';
import { ReindeerFactory } from './reindeerFactory.ts';
import { ReindeerSchedulingError } from './reindeerSchedulingError.ts';
import { SchedulingResult } from './schedulingResult.ts';
import type { SleighPositionAssigner } from './sleighPositionAssigner.ts';

const log = debuglog('scheduling');

/**
 * High-level service orchestrating the reindeer scheduling operation.
 *
 * Coordinates the various scheduling components (factory, calculator,
 * assigner) to produce a final sleigh formation.
 *
 * @author Christmas Town Engineering Team
 * @since 1.0.0
 */
export class ReindeerSchedulerService {
  private readonly positionAssigner: SleighPositionAssigner;

  /** Constructs the service with custom components, or the default ones. */
  constructor(
    positionAssigner: SleighPositionAssigner | null = new DefaultSleighPositionAssigner(),
  ) {
    if (positionAssigner == null) {
      throw new RangeError('PositionAssigner must not be null');
    }
    this.positionAssigner = positionAssigner;
  }

  /** Schedules the standard team of nine reindeer. */
  scheduleStandardTeam(): SchedulingResult {
    log('Scheduling standard reindeer team...');
    const team = ReindeerFactory.createStandardTeam();
    return this.doSchedule(team);
  }

  /** Schedules a custom list of reindeer. */
  scheduleTeam(reindeer: readonly Reindeer[] | null): SchedulingResult {
    log(`Scheduling custom team of size: ${reindeer?.length ?? 0}`);
    return this.doSchedule(reindeer);
  }

  private doSchedule(reindeer: readonly Reindeer[] | null): SchedulingResult {
    try {
      const formation = this.positionAssigner.assignPositions(reindeer);
      const result = SchedulingResult.success(formation);
      log(`Scheduling completed successfully. Formation size: ${formation.length}`);
      return result;
    } catch (e) {
      if (!(e instanceof ReindeerSchedulingError)) {
        throw e;
      }
      log(`Scheduling failed: ${e.message}`);
      return SchedulingResult.failure(e.message);
    }
  }
}
