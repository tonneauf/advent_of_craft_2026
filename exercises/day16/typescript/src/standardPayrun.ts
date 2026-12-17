import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { Payrun } from "./payrun";
import type { Week } from "./week";
import { checkWeeklyCap } from "./weeklyCap";

const HOURS_CAP = 40;

/** Regular weekly run for the day-shift elves. */
export class StandardPayrun extends Payrun {
  protected readonly kind = "REG";
  protected readonly hoursCap = HOURS_CAP;

  protected regularRate(elf: Elf): number {
    return elf.baseRate;
  }

  protected checkRegularPay(elf: Elf): void {
    checkWeeklyCap(elf);
  }
}
