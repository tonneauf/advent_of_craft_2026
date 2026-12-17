import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { Payrun } from "./payrun";
import type { Week } from "./week";

const DAY_MULTIPLIER = 1.5;
const NIGHT_MULTIPLIER = 2.0;

/** Pays the timesheets that the regular runs refuse because they are above the weekly cap. */
export class OvertimePayrun extends Payrun {
  protected readonly kind = "OT";
  protected readonly hoursCap = Infinity;
  protected readonly paysChristmasPremium = false;

  protected regularRate(elf: Elf): number {
    return elf.baseRate * (elf.worksNights ? NIGHT_MULTIPLIER : DAY_MULTIPLIER);
  }
}
