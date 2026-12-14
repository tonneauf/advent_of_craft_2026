import { beforeEach, describe, expect, it } from 'vitest';
import { DefaultSleighPositionAssigner } from '../src/defaultSleighPositionAssigner.ts';
import type { Reindeer } from '../src/reindeer.ts';
import { ReindeerBuilder } from '../src/reindeerBuilder.ts';
import { ReindeerFactory } from '../src/reindeerFactory.ts';
import { ReindeerSchedulerService } from '../src/reindeerSchedulerService.ts';
import { EventType, type SchedulingEvent } from '../src/schedulingEvent.ts';
import { SchedulingEventPublisher } from '../src/schedulingEventPublisher.ts';
import type { SchedulingResult } from '../src/schedulingResult.ts';

const reindeer = (name: string, speed: number): Reindeer =>
  ReindeerBuilder.aReindeer().withIdentifier(`R-${name}`).withName(name).withSpeedRating(speed).build();
const rudolph = (speed: number): Reindeer =>
  ReindeerBuilder.aReindeer().withIdentifier('R-Rudolph').withName('Rudolph')
    .withSpeedRating(speed).asLeadReindeer().build();
const unfit = (name: string, speed: number): Reindeer =>
  ReindeerBuilder.aReindeer().withIdentifier(`R-${name}`).withName(name)
    .withSpeedRating(speed).unfitForDuty().build();
const names = (result: SchedulingResult): string[] => result.formation.map((r) => r.name);

describe('ReindeerSchedulerService', () => {
  let events: SchedulingEvent[];

  const service = (): ReindeerSchedulerService => {
    const publisher = new SchedulingEventPublisher();
    publisher.registerListener((event) => events.push(event));
    return new ReindeerSchedulerService(new DefaultSleighPositionAssigner(), publisher);
  };

  beforeEach(() => {
    events = [];
  });

  it('should place Rudolph in lead even when he is not the fastest', () => {
    const result = service().scheduleTeam([reindeer('Comet', 44.1), rudolph(30.0)]);
    expect(names(result)[0]).toBe('Rudolph');
  });

  it('should place the others fastest first', () => {
    const result = service().scheduleTeam([
      reindeer('Vixen', 39.8), rudolph(55.0), reindeer('Comet', 44.1), reindeer('Dasher', 42.5),
    ]);
    expect(names(result)).toEqual(['Rudolph', 'Comet', 'Dasher', 'Vixen']);
  });

  it('should leave unfit reindeer out of the formation', () => {
    const result = service().scheduleTeam([rudolph(55.0), unfit('Comet', 44.1), reindeer('Dasher', 42.5)]);
    expect(names(result)).toEqual(['Rudolph', 'Dasher']);
  });

  it('should refuse a team of one', () => {
    const result = service().scheduleTeam([rudolph(55.0)]);
    expect(result.isSuccess).toBe(false);
  });

  it('should refuse a team of ten', () => {
    const team = [...ReindeerFactory.createStandardTeam(), reindeer('Olive', 38.0)];
    expect(service().scheduleTeam(team).isSuccess).toBe(false);
  });

  it('should refuse a team with fewer than two fit reindeer', () => {
    const result = service().scheduleTeam([rudolph(55.0), unfit('Comet', 44.1)]);
    expect(result.isSuccess).toBe(false);
  });

  it('should schedule standard team successfully', () => {
    expect(service().scheduleStandardTeam().formation).toHaveLength(9);
    expect(service().scheduleStandardTeam().isSuccess).toBe(true);
  });

  it('should return error message when team is too small', () => {
    const result = service().scheduleTeam([rudolph(55.0)]);
    expect(result.errorMessage).toBe('Team size must be between 2 and 9, got: 1');
  });

  it('should publish success event when scheduling succeeds', () => {
    service().scheduleStandardTeam();
    expect(events[0].type).toBe(EventType.SUCCESS);
  });

  it('should publish failed event when scheduling fails', () => {
    service().scheduleTeam([rudolph(55.0)]);
    expect(events[0].type).toBe(EventType.FAILED);
  });

  it('should return failure for null team', () => {
    expect(service().scheduleTeam(null).isSuccess).toBe(false);
  });

  it('should reject null position assigner', () => {
    expect(() => new ReindeerSchedulerService(null, new SchedulingEventPublisher())).toThrow(RangeError);
  });
});
