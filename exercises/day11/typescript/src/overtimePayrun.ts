import type { Elf } from "./elf";
import type { Pay } from "./pay";
import { PayCalculator } from "./payCalculator";
import { WorkCalendar } from "./workCalendar";
import type { Payrun } from "./payrun";
import type { Week } from "./week";

/** Pays the timesheets that the regular runs refuse because they are above the weekly cap. */
export class OvertimePayrun implements Payrun {
  private readonly calculator = new PayCalculator();

  pay(elf: Elf, week: Week): Pay {
    this.calculator.checkContract(elf);
		const cal = WorkCalendar.workshop()
		const hours = cal.hoursWorked(elf);
		let rate = elf.worksNights ? elf.baseRate * 2.0 : elf.baseRate * 1.5;
		return { elfId: elf.id, week, amount: this.calculator.round(hours * rate), kind: "OT" };
  }
}
