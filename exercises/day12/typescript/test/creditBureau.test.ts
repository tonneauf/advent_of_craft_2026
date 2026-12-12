import { Decimal } from "decimal.js";
import { expect, test } from "vitest";
import { CreditBureau, type CraftAllocationRequest } from "../src/creditBureau";

const bureau = new CreditBureau();
const goodRecord: CraftAllocationRequest = {
    elfName: "Jingle",
    project: "Deluxe Train Set",
    requestedBudget: new Decimal(400),
    yearsOfService: 12,
    deliveredProjectsLastYear: 8,
    lateDeliveriesLastYear: 1,
};

test("should approve when elf has good record", () => {
    const decision = bureau.evaluate(goodRecord);

    expect(decision.result).toBe("approved");
});

test("should return full budget when approved", () => {
    const decision = bureau.evaluate(goodRecord);

    expect(decision.approvedBudget.eq(400)).toBe(true);
});

test("should partially approve when medium risk and budget too high", () => {
    const decision = bureau.evaluate({
        elfName: "Tinker",
        project: "Robotic Reindeer",
        requestedBudget: new Decimal(350),
        yearsOfService: 3,
        deliveredProjectsLastYear: 6,
        lateDeliveriesLastYear: 2,
    });

    expect(decision.result).toBe("partial");
    expect(decision.approvedBudget.eq(200)).toBe(true);
});

test("should reject when elf has poor record", () => {
    const decision = bureau.evaluate({
        elfName: "Grumble",
        project: "Experimental Snow Globe",
        requestedBudget: new Decimal(300),
        yearsOfService: 1,
        deliveredProjectsLastYear: 2,
        lateDeliveriesLastYear: 2,
    });

    expect(decision.result).toBe("rejected");
    expect(decision.approvedBudget.eq(0)).toBe(true);
});

test("should reject when elf delivered nothing", () => {
    const decision = bureau.evaluate({
        elfName: "Grumble",
        project: "Experimental Snow Globe",
        requestedBudget: new Decimal(100),
        yearsOfService: 2,
        deliveredProjectsLastYear: 0,
        lateDeliveriesLastYear: 0,
    });

    expect(decision.result).toBe("rejected");
});

test("should reject when elf has less than a year of activity", () => {
		const decision = bureau.evaluate({
			elfName: "Grumble",
			project: "Experimental Snow Globe",
			requestedBudget: new Decimal(100),
			yearsOfService: 0.5,
			deliveredProjectsLastYear: 10,
			lateDeliveriesLastYear: 0,
		});

		expect(decision.result).toBe("rejected");
});

test("should explain rejection to elf that has less than a year of activity", () => {
		const decision = bureau.evaluate({
			elfName: "Grumble",
			project: "Experimental Snow Globe",
			requestedBudget: new Decimal(100),
			yearsOfService: 0.5,
			deliveredProjectsLastYear: 10,
			lateDeliveriesLastYear: 0,
		});

		expect(decision.explanation).toBe("You are currently in a trial period, and this status applies regardless of your past deliveries.");
});

test("should explain to elf with medium risk that is allowance is capped to 200", () => {
		const decision = bureau.evaluate({
				elfName: "Tinker",
				project: "Robotic Reindeer",
				requestedBudget: new Decimal(350),
				yearsOfService: 3,
				deliveredProjectsLastYear: 6,
				lateDeliveriesLastYear: 2,
		});

		expect(decision.explanation).toBe("Notice: you are classified as medium risk, and your cap is set to 200 in any case.");
});