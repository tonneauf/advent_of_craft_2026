import { beforeEach, describe, expect, test } from "vitest";
import type { Alert } from "../src/alert";
import { LeakAlerts } from "../src/leakAlerts";
import type { Pager } from "../src/pager";
import type { Reading } from "../src/reading";

describe("LeakAlerts", () => {
  let paged: Alert[];
  let pager: Pager;

  beforeEach(() => {
    paged = [];
    pager = { send: async (_apiKey, alert) => { paged.push(alert); } };
  });

  const serviceWith = (...readings: Reading[]) => new LeakAlerts({ allReadings: () => readings }, pager);

  test("alerts the night elf when the level is low", async () => {
    const service = serviceWith({ zone: "north", level: 8 });

    const alerts = await service.alertsFor("north", [{ name: "Pip", shift: 3 }]);

    expect(alerts).toHaveLength(1);
    expect(alerts[0].elf).toBe("Pip");
    expect(alerts[0].level).toBe(8);
  });

  test("stays quiet when the level is fine", async () => {
    const service = serviceWith({ zone: "north", level: 20 });

    expect(await service.alertsFor("north", [{ name: "Pip", shift: 3 }])).toEqual([]);
  });

  test("does not page the day shift", async () => {
    const service = serviceWith({ zone: "north", level: 8 });

    expect(await service.alertsFor("north", [{ name: "Tilly", shift: 1 }])).toEqual([]);
  });

  test("ignores readings from other zones", async () => {
    const service = serviceWith({ zone: "south", level: 8 });

    expect(await service.alertsFor("north", [{ name: "Pip", shift: 4 }])).toEqual([]);
  });

  test("every alert is paged", async () => {
    const service = serviceWith({ zone: "north", level: 5 });

    const alerts = await service.alertsFor("north", [{ name: "Pip", shift: 3 }]);

    expect(paged).toEqual(alerts);
  });

  test("counts the elves on shifts three and four", () => {
    const service = serviceWith();

    const coverage = service.nightCoverage([
      { name: "Pip", shift: 3 },
      { name: "Wren", shift: 4 },
      { name: "Tilly", shift: 1 },
    ]);

    expect(coverage).toBe(2);
  });

  test("stamps the alert with the current time", async () => {
    const service = serviceWith({ zone: "north", level: 5 });

    const [alert] = await service.alertsFor("north", [{ name: "Pip", shift: 3 }]);

    expect(Math.abs(Date.now() - alert.at.getTime())).toBeLessThanOrEqual(350);
  });

	test("alert is received once", async () => {
    const service = serviceWith({ zone: "north", level: 5 }, { zone: "north", level: 4 });

    const alerts = await service.alertsFor("north", [{ name: "Pip", shift: 3 }]);

    expect(alerts).toHaveLength(1);
	});

	test("too many alerts make the test slow", async () => {
    const service = serviceWith({ zone: "north", level: 5 });

    const beforeDate = new Date().getTime();
    const alerts = await service.alertsFor("north", [{ name: "Pip", shift: 3 }, { name: "Pipa", shift: 4 }]);
    const afterDate = new Date().getTime();

    expect(alerts).toHaveLength(2);
    expect(alerts[0].at.getTime()).toBeGreaterThanOrEqual(beforeDate);
    expect(alerts[0].at.getTime()).toBeLessThanOrEqual(afterDate);
	});

	test("when a pager is disconnected, other pager should receive alerts", async () => {
			let faultyPager = true;
			const service = new LeakAlerts(
				{ allReadings: () => [{zone: "north", level: 0 }] },
				{ send: async (_apiKey, alert) => {
					if (faultyPager) {
						faultyPager = false;
						throw "err";
					}
					else {
						paged.push(alert);
					}
				}
			});

			await service.alertsFor("north", [{ name: "Pip", shift: 3 }, { name: "Wren", shift: 4 }]);

			expect(paged).toHaveLength(1);
	})
});
