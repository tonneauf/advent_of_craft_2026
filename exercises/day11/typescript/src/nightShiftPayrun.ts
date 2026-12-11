import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { PayCalculator } from "./payCalculator";
import type { Payrun } from "./payrun";
import type { Week } from "./week";

/** Weekly run for the elves working nights, outside the peak season. */
export class NightShiftPayrun implements Payrun {
  private readonly calculator = new PayCalculator();

  pay(elf: Elf, week: Week): Pay {
    return this.calculator.computePay(elf, week, true, false);
  }
}
