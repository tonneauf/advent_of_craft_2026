import type { Elf } from "./elf";
import type { Pay } from "./pay";
import type { Week } from "./week";

const MINIMUM_REST_HOURS = 11;
const DAY_MULTIPLIER = 2.0;
const NIGHT_MULTIPLIER = 3.0;

/** Pay regime of the elves on call during Christmas Eve week, whichever run would normally pay them. */
function canApplyTo(elf: Elf, week: Week): boolean {
  if (!(elf.onCall && week.hasChristmasEve())) {
    return false;
  }
  if (elf.restHours < MINIMUM_REST_HOURS) {
    throw new Error(`Not enough rest for ${elf.id}`);
  }
  return true;
}

/** The pay of an elf on call in Christmas week, or undefined when the on-call regime does not apply. */
export function payIfOnCall(elf: Elf, week: Week): Pay | undefined {
  if (!canApplyTo(elf, week)) {
    return undefined;
  }
  const multiplier = elf.worksNights ? NIGHT_MULTIPLIER : DAY_MULTIPLIER;
  const amount = elf.loggedHours * elf.baseRate * multiplier;
  return { elfId: elf.id, week, amount: Math.round(amount * 100.0) / 100.0, kind: "ON-CALL" };
}
