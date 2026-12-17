import type { Elf } from "./elf";
import type { Week } from "./week";

const MINIMUM_NIGHT_REST_HOURS = 8;

/** Article 3: in Christmas week, a night elf who is not on call must rest; below 8 hours of sleep the run refuses to pay. */
export function checkNightRest(elf: Elf, week: Week): void {
  if (elf.worksNights && !elf.onCall && week.hasChristmasEve() && elf.restHours < MINIMUM_NIGHT_REST_HOURS) {
    throw new Error(`Not enough rest for ${elf.id}`);
  }
}
