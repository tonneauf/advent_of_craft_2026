import { describe, expect, it } from "vitest";
import type { Adjustment } from "../src/adjustment";
import { workshopsUnderQuota } from "../src/workshopQuota";

const adj = (workshop: string, units: number): Adjustment => ({ workshop, units });

describe("workshopsUnderQuota", () => {
  it("a workshop that produced less than fifty units is under quota", () => {
    expect(workshopsUnderQuota([adj("Doll Shop", 30)])).toEqual(["Doll Shop"]);
  });

  it("a workshop that produced fifty units is not under quota", () => {
    expect(workshopsUnderQuota([adj("Doll Shop", 50)])).toEqual([]);
  });

	it("workshops under quota come out sorted by name", () => {
		expect(workshopsUnderQuota([adj("Train Shop", 10), adj("Doll Shop", 20), adj("Kite Shop", 30)])).toEqual(["Doll Shop", "Kite Shop", "Train Shop"]);
	});

	it("adjustments of the same workshop are added up, returns (negative units) included", () => {
		expect(workshopsUnderQuota([adj("Train Shop", 30), adj("Train Shop", 30), adj("Kite Shop", 60), adj("Kite Shop", -25)])).toEqual(["Kite Shop"]);
	})
});
