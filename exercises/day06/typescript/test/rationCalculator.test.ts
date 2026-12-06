import { expect, test } from "vitest";
import { dailyRationLitres } from "../src/rationCalculator.js";
import { runRation } from "../src/rationCli.js";
import type { Elf, Workshop } from "../src/roster.js";

const toyAssembly: Workshop = { name: "Toy Assembly", kind: "ASSEMBLY", capacityLitres: 2000 };

test("a day shift elf gets 3 litres", () => {
  const pip: Elf = { name: "Pip", workshop: "Toy Assembly", role: "CRAFTSPERSON", shift: "DAY" };

  expect(dailyRationLitres(pip, toyAssembly, 1800)).toBe(3.0);
});

test("sensor cannot send negative stock", () => {
	runRation(["Pip", -1000], (out) => expect(out).toContain("ERROR: For input string:"))
});

test("ration should be reduces when stock is below 30%", () => {
  const pip: Elf = { name: "Pip", workshop: "Toy Assembly", role: "CRAFTSPERSON", shift: "DAY" };

	expect(dailyRationLitres(pip, toyAssembly, 400)).toBe(2);
});
