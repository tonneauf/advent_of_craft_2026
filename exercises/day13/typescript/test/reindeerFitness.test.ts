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

	// TOFIX: the actual limit is not tested, the rule is that a flight cannot take more than 8 hours
  it("grounds a reindeer after 10 hours", () => {
    // Given a reindeer that flew 10 hours
    // IMPROVE: extract a constant such as HOURS_IN_MS = 60 * 60 * 1000 for better readability, use it everywhere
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
