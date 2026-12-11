import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { PayCalculator } from "./payCalculator";
import type { Payrun } from "./payrun";
import type { Week } from "./week";

/** Weekly run during the peak season (November and December). */
export class PeakSeasonPayrun implements Payrun {
  private readonly calculator = new PayCalculator();

  pay(elf: Elf, week: Week): Pay {
    return this.calculator.computePay(elf, week, elf.worksNights, true);
  }
}
