import type { Elf } from "../src/elf";
import { Week } from "../src/week";

export const PEAK_WEEK = Week.starting(2026, 12, 7);
export const CHRISTMAS_WEEK = Week.starting(2026, 12, 21);

export const PIP: Elf = { id: "e01", name: "Pip", baseRate: 12.0, loggedHours: 38, restHours: 14, worksNights: false, onCall: false };
export const TINSEL: Elf = { id: "e02", name: "Tinsel", baseRate: 14.5, loggedHours: 40, restHours: 12, worksNights: false, onCall: true };
export const JINGLE: Elf = { id: "e03", name: "Jingle", baseRate: 11.0, loggedHours: 46, restHours: 11, worksNights: false, onCall: false };
export const HOLLY: Elf = { id: "e04", name: "Holly", baseRate: 13.0, loggedHours: 36, restHours: 15, worksNights: true, onCall: false };
export const SPROUT: Elf = { id: "e05", name: "Sprout", baseRate: 12.5, loggedHours: 44, restHours: 10, worksNights: true, onCall: true };
export const BRAMBLE: Elf = { id: "e06", name: "Bramble", baseRate: 15.0, loggedHours: 52, restHours: 9, worksNights: false, onCall: false };
export const NUTMEG: Elf = { id: "e07", name: "Nutmeg", baseRate: 12.0, loggedHours: 50, restHours: 12, worksNights: true, onCall: true };

export const DAY_ELVES: Elf[] = [PIP, TINSEL, JINGLE, BRAMBLE];
export const NIGHT_ELVES: Elf[] = [HOLLY, SPROUT, NUTMEG];
export const HEAVY_TIMESHEETS: Elf[] = [BRAMBLE, NUTMEG];
export const ONCALL_TIMESHEETS: Elf[] = [TINSEL, SPROUT, NUTMEG];