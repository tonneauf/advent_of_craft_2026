import { checkContract } from "./contract";
import type { Elf } from "./elf";
import { canApplyTo } from "./onCallPay";
import type { Pay } from "./pay";
import type { Payrun } from "./payrun";
import type { Week } from "./week";
import { checkWeeklyCap } from "./weeklyCap";

const HOURS_PER_WEEK = 40;
const DAY_ON_CALL_MULTIPLIER = 2.0;
const NIGHT_ON_CALL_MULTIPLIER = 3.0;

/** Regular weekly run for the day-shift elves. */
export class StandardPayrun implements Payrun {
  pay(elf: Elf, week: Week): Pay {
    checkContract(elf);

    if (canApplyTo(elf, week)) {
      const multiplier = elf.worksNights ? NIGHT_ON_CALL_MULTIPLIER : DAY_ON_CALL_MULTIPLIER;
      const amount = elf.loggedHours * elf.baseRate * multiplier;
      return { elfId: elf.id, week, amount: Math.round(amount * 100.0) / 100.0, kind: "ON-CALL" };
    }

    checkWeeklyCap(elf);

    const hours = Math.min(elf.loggedHours, HOURS_PER_WEEK);
    const amount = hours * (elf.baseRate + (week.hasChristmasEve() ? 0.5 : 0));
    return { elfId: elf.id, week, amount: Math.round(amount * 100.0) / 100.0, kind: "REG" };
  }
}
