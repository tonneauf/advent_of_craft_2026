import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { PayCalculator } from "./payCalculator";
import type { Payrun } from "./payrun";
import type { Week } from "./week";

/** Weekly run for the elves doing oncalls. */
export class OnCallPayrun implements Payrun {
  private readonly calculator = new PayCalculator();

  pay(elf: Elf, week: Week): Pay {
    this.calculator.checkContract(elf);
		this.calculator.checkWeeklyCap(elf);

		const rate = elf.worksNights ? elf.baseRate * 3 : elf.baseRate * 2;
		const	hours = elf.loggedHours;
		const	kind = 'ON-CALL';

		return { elfId: elf.id, week: week, amount: this.calculator.round(hours * rate), kind };
  }
}
