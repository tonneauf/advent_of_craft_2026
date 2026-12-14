import type { Reindeer } from './reindeer.ts';

/**
 * Default implementation of the {@link Reindeer} interface.
 *
 * Encapsulates the state of a single reindeer entity within the
 * Christmas Town scheduling domain.
 *
 * @author Christmas Town Engineering Team
 * @since 1.0.0
 */
export class ReindeerImpl implements Reindeer {
  readonly identifier: string;
  readonly name: string;
  readonly speedRating: number;
  readonly isLeadReindeer: boolean;
  readonly isFitForDuty: boolean;

  /**
   * Constructs a new `ReindeerImpl` instance.
   *
   * @throws RangeError if any parameter is invalid
   */
  constructor(identifier: string, name: string, speedRating: number, leadReindeer: boolean, fitForDuty: boolean) {
    if (identifier == null || identifier.trim() === '') {
      throw new RangeError('Reindeer identifier must not be null or blank');
    }
    if (name == null || name.trim() === '') {
      throw new RangeError('Reindeer name must not be null or blank');
    }
    if (speedRating <= 0) {
      throw new RangeError(`Speed rating must be positive, got: ${speedRating}`);
    }
    this.identifier = identifier;
    this.name = name;
    this.speedRating = speedRating;
    this.isLeadReindeer = leadReindeer;
    this.isFitForDuty = fitForDuty;
  }

  equals(other: Reindeer): boolean {
    if (this === other) return true;
    if (!(other instanceof ReindeerImpl)) return false;
    return this.identifier === other.identifier;
  }
}
