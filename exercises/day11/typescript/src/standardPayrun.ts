import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { PayCalculator } from "./payCalculator";
import type { Payrun } from "./payrun";
import type { Week } from "./week";

/** Regular weekly run for the day-shift elves. */
export class StandardPayrun implements Payrun {
  private readonly calculator = new PayCalculator();

  pay(elf: Elf, week: Week): Pay {
    return this.calculator.computePay(elf, week, false, false);
  }
}
