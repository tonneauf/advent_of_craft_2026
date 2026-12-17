import { checkContract } from "./contract";
import type { Elf } from "./elf";
import { canApplyTo } from "./onCallPay";
import { checkNightRest } from "./nightRest";
import type { Pay } from "./pay";
import type { Payrun } from "./payrun";
import type { Week } from "./week";
import { checkWeeklyCap } from "./weeklyCap";

const HOURS_PER_WEEK = 40;
const DAY_ON_CALL_MULTIPLIER = 2.0;
const NIGHT_ON_CALL_MULTIPLIER = 3.0;
const NIGHT_DIFFERENTIAL = 0.8;
const CHRISTMAS_WEEK_DIFFERENTIAL = 0.5;

/** Weekly run for the elves working nights. */
export class NightShiftPayrun implements Payrun {
  pay(elf: Elf, week: Week): Pay {
    checkContract(elf);

    if (canApplyTo(elf, week)) {
      const multiplier = elf.worksNights ? NIGHT_ON_CALL_MULTIPLIER : DAY_ON_CALL_MULTIPLIER;
      const amount = elf.loggedHours * elf.baseRate * multiplier;
      return { elfId: elf.id, week, amount: Math.round(amount * 100.0) / 100.0, kind: "ON-CALL" };
    }

    checkNightRest(elf, week);

    checkWeeklyCap(elf);

    const hours = Math.min(elf.loggedHours, HOURS_PER_WEEK);
    const rate = elf.baseRate + NIGHT_DIFFERENTIAL + (week.hasChristmasEve() ? CHRISTMAS_WEEK_DIFFERENTIAL : 0);
    const amount = hours * rate;
    return { elfId: elf.id, week, amount: Math.round(amount * 100.0) / 100.0, kind: "REG" };
  }
}
