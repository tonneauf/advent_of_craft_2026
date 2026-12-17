import assert from "node:assert/strict";
import { Given, Then, When } from "@cucumber/cucumber";
import type { Elf } from "../src/elf";
import type { Pay } from "../src/pay";
import type { Payrun } from "../src/payrun";
import { NightShiftPayrun } from "../src/nightShiftPayrun";
import { PeakSeasonPayrun } from "../src/peakSeasonPayrun";
import { StandardPayrun } from "../src/standardPayrun";
import { Week } from "../src/week";

const CHRISTMAS_WEEK = Week.starting(2026, 12, 21);
const DEFAULT_REST_HOURS = 12;

interface PayrollWorld {
  rate: number;
  loggedHours: number;
  worksNights: boolean;
  restHours?: number;
  onCall: boolean;
  pay?: Pay;
  refusal?: Error;
}

function payElf(world: PayrollWorld, payrun: Payrun): Pay {
  const elf: Elf = {
    id: "e99",
    name: "Sprig",
    baseRate: world.rate,
    loggedHours: world.loggedHours,
    restHours: world.restHours ?? DEFAULT_REST_HOURS,
    worksNights: world.worksNights,
    onCall: world.onCall,
  };
  return payrun.pay(elf, CHRISTMAS_WEEK);
}

function payAttempt(world: PayrollWorld, payrun: Payrun): void {
  try {
    world.pay = payElf(world, payrun);
  } catch (error) {
    world.refusal = error as Error;
  }
}

Given("a day elf paid {float} an hour who logged {float} hours", function (this: PayrollWorld, rate: number, loggedHours: number) {
  this.rate = rate;
  this.loggedHours = loggedHours;
  this.worksNights = false;
});

Given("a night elf paid {float} an hour who logged {float} hours", function (this: PayrollWorld, rate: number, loggedHours: number) {
  this.rate = rate;
  this.loggedHours = loggedHours;
  this.worksNights = true;
});

Given("the elf is on call", function (this: PayrollWorld) {
  this.onCall = true;
});

Given("the elf is not on call", function (this: PayrollWorld) {
  this.onCall = false;
});

Given("the elf slept {float} hours", function (this: PayrollWorld, restHours: number) {
  this.restHours = restHours;
});

When("the standard run pays the elf for Christmas week", function (this: PayrollWorld) {
  payAttempt(this, new StandardPayrun());
});

When("the night shift run pays the elf for Christmas week", function (this: PayrollWorld) {
  payAttempt(this, new NightShiftPayrun());
});

When("the peak season run pays the elf for Christmas week", function (this: PayrollWorld) {
  payAttempt(this, new PeakSeasonPayrun());
});

Then("the elf is paid {float} on call", function (this: PayrollWorld, amount: number) {
  assert.ok(this.pay, "expected a pay, the run refused instead");
  assert.ok(Math.abs(this.pay.amount - amount) < 0.001, `expected ${amount}, got ${this.pay.amount}`);
  assert.equal(this.pay.kind, "ON-CALL");
});

Then("the elf is paid {float}", function (this: PayrollWorld, amount: number) {
  assert.ok(this.pay, "expected a pay, the run refused instead");
  assert.ok(Math.abs(this.pay.amount - amount) < 0.001, `expected ${amount}, got ${this.pay.amount}`);
});

Then("the run refuses to pay the elf", function (this: PayrollWorld) {
  assert.ok(this.refusal, "expected the run to refuse to pay the elf");
  assert.equal(this.pay, undefined);
});
