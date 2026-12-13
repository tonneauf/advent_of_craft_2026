import type { Reindeer } from "./reindeer.ts";

// Maximum number of flight hours allowed
const MAX_FLIGHT_HOURS = 8;

export class ReindeerFitness {
  canFly(reindeer: Reindeer): boolean {
    // Calculate the total flight hours in the last 24 hours
    let hours = 0;
    for (const flight of reindeer.flights) {
			// TOFIX: a flight that began before 24h ago and ended less than 24h ago is not taken into account; seems like a bug
      if (flight.start > new Date(Date.now() - 24 * 60 * 60 * 1000)) {
				// IMPROVE: are you sure about flooring the number of hours ? you will undercount the reindeer's flight time
        hours += Math.floor((flight.end.getTime() - flight.start.getTime()) / (60 * 60 * 1000));
      }
    }
    // Check if the reindeer is healthy and has not exceeded the max flight hours
    // TOFIX: missing equality check? The comment on the constant said "allowed", I expected it to be included
    return reindeer.healthy && hours < MAX_FLIGHT_HOURS;
  }
}
