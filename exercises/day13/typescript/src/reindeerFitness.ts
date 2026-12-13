import type { Reindeer } from "./reindeer.ts";

// Maximum number of flight hours allowed
const MAX_FLIGHT_HOURS = 8;

export class ReindeerFitness {
  // IMPROVE: reads the clock via Date.now() while StableBoard injects one; accept a clock/now parameter so the 24h window is deterministic to test.
  canFly(reindeer: Reindeer): boolean {
    // Calculate the total flight hours in the last 24 hours
    let hours = 0;
    for (const flight of reindeer.flights) {
      // TOFIX: only flight.start is checked, so a flight that began before the window but overlaps it counts as 0 hours (a 9h tour starting 25h ago and ending 16h ago contributes nothing); count the time overlapping the window instead.
      if (flight.start > new Date(Date.now() - 24 * 60 * 60 * 1000)) {
        hours += Math.floor((flight.end.getTime() - flight.start.getTime()) / (60 * 60 * 1000));
      }
    }
    // Check if the reindeer is healthy and has not exceeded the max flight hours
    // TOFIX: grounds a reindeer that flew exactly 8 hours (8 < 8 is false), but SLEIGH-42 only requires rest after MORE than 8; and since Math.floor truncates above, changing this to <= alone would let an 8h30m flight pass — compare exact durations.
    return reindeer.healthy && hours < MAX_FLIGHT_HOURS;
  }
}
