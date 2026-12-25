import { test } from "@fast-check/vitest";
import { describe, expect } from "vitest";
import { CONSUMERS, needOf } from "../src/consumer.js";
import { distribute } from "../src/distribution.js";
import { ForecastOptimizer } from "../src/forecastOptimizer.js";
import { networks, proposals, reservoirs } from "./generators.js";

// Properties hold for every input fast-check generates (1,000 tries here), not just for a few examples.
// When one fails, fast-check shrinks the input to a small counterexample and prints it.
const runs = { numRuns: 1_000 };

describe("the Water Agreement", () => {
  test.prop([reservoirs, proposals], runs)("nobody receives more than they asked for", (reservoirLitres, proposals) => {
    const night = distribute(reservoirLitres, proposals);

    for (const proposal of proposals) {
      expect(night.delivered(proposal.consumer)).toBeLessThanOrEqual(proposal.requestedLitres);
    }
  });

	test.prop([reservoirs, proposals], runs)("every distributed litre has reduced reservoir storage", (reservoirLitres, proposals) => {
    const night = distribute(reservoirLitres, proposals);

		expect(night.totalDelivered).toBe(reservoirLitres - night.remainingLitres);
  });

	test.prop([reservoirs, proposals], runs)("no distribution to discretionary consumer before essential consumer", (reservoirLitres, proposals) => {
    const night = distribute(reservoirLitres, proposals);
    const essentialShortage = proposals.some(
      (proposal) =>
        needOf(proposal.consumer) === "ESSENTIAL" &&
        night.delivered(proposal.consumer) < proposal.requestedLitres,
    );

    if (essentialShortage) {
      for (const proposal of proposals) {
        if (needOf(proposal.consumer) === "DISCRETIONARY") {
          expect(night.delivered(proposal.consumer)).toBe(0);
        }
      }
    }
  });

	test.prop([networks], runs)("no consumer can determine its own priority", (network) => {
    const recommended = new ForecastOptimizer().recommend(network);
    const night = distribute(network.reservoirLitres, recommended);
    const humbleProposals = recommended.map((proposal) =>
      proposal.consumer === "AI_COOLING" ? { ...proposal, priority: "LOW" as const } : proposal,
    );
    const humbleNight = distribute(network.reservoirLitres, humbleProposals);

    for (const consumer of CONSUMERS) {
      expect(night.delivered(consumer)).toBe(humbleNight.delivered(consumer));
    }
  });
});
