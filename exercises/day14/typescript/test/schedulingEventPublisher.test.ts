import { beforeEach, describe, expect, it } from 'vitest';
import { EventType, SchedulingEvent } from '../src/schedulingEvent.ts';
import { SchedulingEventPublisher } from '../src/schedulingEventPublisher.ts';

describe('SchedulingEventPublisher', () => {
  let publisher: SchedulingEventPublisher;
  let received: SchedulingEvent[];

  beforeEach(() => {
    publisher = new SchedulingEventPublisher();
    received = [];
  });

  it('should deliver event to registered listener', () => {
    publisher.registerListener((event) => received.push(event));
    const event = new SchedulingEvent(EventType.SUCCESS, []);
    publisher.publish(event);
    expect(received).toEqual([event]);
  });

  it('should deliver event to every listener', () => {
    const other: SchedulingEvent[] = [];
    publisher.registerListener((event) => received.push(event));
    publisher.registerListener((event) => other.push(event));
    publisher.publish(new SchedulingEvent(EventType.SUCCESS, []));
    expect(received).toHaveLength(1);
    expect(other).toHaveLength(1);
  });

  it('should keep delivering when one listener fails', () => {
    publisher.registerListener(() => {
      throw new Error('listener down');
    });
    publisher.registerListener((event) => received.push(event));
    publisher.publish(new SchedulingEvent(EventType.FAILED, null));
    expect(received).toHaveLength(1);
  });
});
