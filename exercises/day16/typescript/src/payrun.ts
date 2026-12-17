import { checkContract } from "./contract";
import type { Elf } from "./elf";
import { payIfOnCall } from "./onCallPay";
import type { Pay } from "./pay";
import type { Week } from "./week";

const CHRISTMAS_PREMIUM = 0.5;

/** Skeleton shared by the weekly runs: contract check, on-call regime, run checks, then regular pay. */
export abstract class Payrun {
  protected abstract readonly kind: string;
  protected abstract readonly hoursCap: number;
  /** Article 2 applies to every run by default; a run that does not pay the premium opts out. */
  protected readonly paysChristmasPremium = true;

  pay(elf: Elf, week: Week): Pay {
    checkContract(elf);

    const onCallPay = payIfOnCall(elf, week);
    if (onCallPay) {
      return onCallPay;
    }

    this.checkRegularPay(elf, week);

    const rate = this.regularRate(elf, week) + this.christmasPremium(week);
    const amount = Math.min(elf.loggedHours, this.hoursCap) * rate;
    return { elfId: elf.id, week, amount: Math.round(amount * 100.0) / 100.0, kind: this.kind };
  }

  /** The rate paid per regular hour; each run brings its own differentials and bonuses. */
  protected abstract regularRate(elf: Elf, week: Week): number;

  /** Article 2: in Christmas week, every hour logged is paid 50 cents more. */
  protected christmasPremium(week: Week): number {
    return this.paysChristmasPremium && week.hasChristmasEve() ? CHRISTMAS_PREMIUM : 0;
  }

  /** The checks a run applies before paying regular hours; nothing by default. */
  protected checkRegularPay(elf: Elf, week: Week): void {}
}
