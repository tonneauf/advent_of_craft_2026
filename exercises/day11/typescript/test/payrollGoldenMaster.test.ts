import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { expect, it } from "vitest";
import type { Elf } from "../src/elf";
import { NightShiftPayrun } from "../src/nightShiftPayrun";
import { OvertimePayrun } from "../src/overtimePayrun";
import { PeakSeasonPayrun } from "../src/peakSeasonPayrun";
import type { Payrun } from "../src/payrun";
import { StandardPayrun } from "../src/standardPayrun";
import { OnCallPayrun } from "../src/onCallPayrun";
import { DAY_ELVES, HEAVY_TIMESHEETS, NIGHT_ELVES, PEAK_WEEK, ONCALL_TIMESHEETS } from "./roster";

const APPROVED = "test/payroll.approved.txt";
const RECEIVED = "test/payroll.received.txt";

function section(title: string, payrun: Payrun, elves: Elf[]): string {
  const lines = elves.map((elf) => `${elf.id} ${render(payrun, elf)}\n`);
  return `# ${title}\n${lines.join("")}`;
}

function render(payrun: Payrun, elf: Elf): string {
  try {
    const pay = payrun.pay(elf, PEAK_WEEK);
    return `${pay.kind} ${pay.amount.toFixed(2)}`;
  } catch (refused) {
    return `REFUSED ${(refused as Error).message}`;
  }
}

function verify(actual: string): void {
  if (!existsSync(APPROVED)) {
    writeFileSync(RECEIVED, actual);
    throw new Error(`No approved file yet. Review ${RECEIVED} and rename it to ${APPROVED}`);
  }
  const approved = readFileSync(APPROVED, "utf8").replace(/\r\n/g, "\n");
  if (approved !== actual) {
    writeFileSync(RECEIVED, actual);
  } else {
    rmSync(RECEIVED, { force: true });
  }
  expect(actual).toBe(approved);
}

it("payruns keep paying the same way", () => {
  const out =
    section("standard", new StandardPayrun(), DAY_ELVES) +
    section("night shift", new NightShiftPayrun(), NIGHT_ELVES) +
    section("peak season", new PeakSeasonPayrun(), DAY_ELVES) +
    section("overtime", new OvertimePayrun(), HEAVY_TIMESHEETS) +
    section("on call", new OnCallPayrun(), ONCALL_TIMESHEETS);
  verify(out);
});
