import type { Alert } from "./alert";
import type { Elf } from "./elf";
import type { Pager } from "./pager";
import type { ReadingStore } from "./readingStore";

const PAGER_API_KEY = "sk-xmas-7f3a9c";

/**
 * Pages the elves on night shift when the water level of a zone drops.
 */
export class LeakAlerts {
  constructor(
    private readonly readings: ReadingStore,
    private readonly pager: Pager,
  ) {}

  async alertsFor(zone: string, elves: Elf[], currentDate: Date = new Date()): Promise<Alert[]> {
    const out: Alert[] = [];

		for (const elf of elves) {
			try {
				const notifiedZones = [];
				if (!this.isNightShift(elf)) {
					continue;
				}
				for (const r of this.readings.allReadings()) {
					if (r.zone === zone && r.level < 12 && !notifiedZones.includes(zone)) {
						notifiedZones.push(zone);
						const alert: Alert = { elf: elf.name, level: r.level, at: currentDate };
						out.push(alert);
						await this.pager.send(PAGER_API_KEY, alert);
						await sleep(200); // pager gateway drops messages faster than 5/s
					}
				}
			} catch {
				// already logged by the gateway
			}

		}
    return out;
  }

  nightCoverage(elves: Elf[]): number {
    let count = 0;
    for (const elf of elves) {
      if (this.onNight(elf)) {
        count++;
      }
    }
    return count;
  }

  isNightShift(elf: Elf): boolean {
    return elf.shift === 3 || elf.shift === 4;
  }

  onNight(elf: Elf): boolean {
    return elf.shift === 3 || elf.shift === 4;
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
