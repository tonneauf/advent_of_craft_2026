import { describe, expect, it } from "vitest";
import { ReindeerFitness } from "../src/reindeerFitness.ts";

describe("ReindeerFitness", () => {
  const fitness = new ReindeerFitness();

  it("lets a healthy reindeer fly", () => {
    expect(fitness.canFly({ name: "Dasher", healthy: true, flights: [] })).toBe(true);
  });

  it("grounds a sick reindeer", () => {
    expect(fitness.canFly({ name: "Comet", healthy: false, flights: [] })).toBe(false);
  });

  // IMPROVE: no test at the 8-hour boundary where the rule actually bites (hours < MAX_FLIGHT_HOURS wrongly grounds it), nor for a flight partially overlapping the window; the 10-hour case passes even with a broken comparison.
  it("grounds a reindeer after 10 hours", () => {
    // Given a reindeer that flew 10 hours
    const start = new Date(Date.now() - 12 * 60 * 60 * 1000);
    const dasher = {
      name: "Dasher",
      healthy: true,
      flights: [{ start, end: new Date(start.getTime() + 10 * 60 * 60 * 1000) }],
    };

    // Then it cannot fly
    expect(fitness.canFly(dasher)).toBe(false);
  });
});
