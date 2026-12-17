import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { Payrun } from "./payrun";
import { checkNightRest } from "./nightRest";
import type { Week } from "./week";
import { checkWeeklyCap } from "./weeklyCap";

const HOURS_CAP = 40;
const NIGHT_DIFFERENTIAL = 0.8;

/** Weekly run for the elves working nights. */
export class NightShiftPayrun extends Payrun {
  protected readonly kind = "REG";
  protected readonly hoursCap = HOURS_CAP;

  protected regularRate(elf: Elf): number {
    return elf.baseRate + NIGHT_DIFFERENTIAL;
  }

  protected checkRegularPay(elf: Elf, week: Week): void {
    checkNightRest(elf, week);
    checkWeeklyCap(elf);
  }
}
