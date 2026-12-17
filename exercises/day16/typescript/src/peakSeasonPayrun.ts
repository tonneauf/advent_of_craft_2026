import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { Payrun } from "./payrun";
import { checkNightRest } from "./nightRest";
import type { Week } from "./week";
import { checkWeeklyCap } from "./weeklyCap";

const HOURS_CAP = 48;
const SEASONAL_BONUS = 1.1;
const NIGHT_DIFFERENTIAL = 0.8;

/** Weekly run during the peak season (November and December). */
export class PeakSeasonPayrun extends Payrun {
  protected readonly kind = "REG";
  protected readonly hoursCap = HOURS_CAP;

  protected regularRate(elf: Elf): number {
    let rate = elf.baseRate * SEASONAL_BONUS;
    if (elf.worksNights) {
      rate += NIGHT_DIFFERENTIAL;
    }
    return rate;
  }

  protected checkRegularPay(elf: Elf, week: Week): void {
    checkNightRest(elf, week);
    checkWeeklyCap(elf);
  }
}
