import { beforeEach, describe, expect, test } from "vitest";
import { DeliveryLedger } from "../src/deliveryLedger.ts";
import { DeliveryPlanner } from "../src/deliveryPlanner.ts";
import { Destination } from "../src/destination.ts";
import { Gift } from "../src/gift.ts";

describe("DeliveryPlanner", () => {
  let ledger: DeliveryLedger;
  let planner: DeliveryPlanner;

  beforeEach(() => {
    ledger = new DeliveryLedger(new Date(2026, 11, 24));
    planner = new DeliveryPlanner(ledger);
  });

  test("sends a digital gift by email", () => {
    planner.chooseDeliveryMethod(new Gift("G001", "E-book", 0, true), new Destination("Paris", 2400, false, false));

    expect(ledger.lines()).toContain("2026-12-24;G001;EML");
  });

  test("sends a parcel between 1 kg and 30 kg to a near city by classic sleigh", () => {
    planner.chooseDeliveryMethod(new Gift("G002", "Teddy bear", 5000, false), new Destination("Rovaniemi", 120, false, false));

    expect(ledger.lines()).toContain("2026-12-24;G002;SLG");
  });

  test("sends a parcel under 1 kg to a near city by drone", () => {
    planner.chooseDeliveryMethod(new Gift("G004", "Letter", 900, false), new Destination("Rovaniemi", 120, false, false));

    expect(ledger.lines()).toContain("2026-12-24;G004;DRN");
  });

  test("sends a parcel of exactly 1 kg to a near city by classic sleigh", () => {
    planner.chooseDeliveryMethod(new Gift("G005", "Book", 1000, false), new Destination("Rovaniemi", 120, false, false));

    expect(ledger.findLastCode("G005")).not.toBe("DRN");
    expect(ledger.lines()).toContain("2026-12-24;G005;SLG");
  });

  test("sends a gift across the ocean by magic sleigh", () => {
    planner.chooseDeliveryMethod(new Gift("G003", "Kite", 900, false), new Destination("Montréal", 4200, false, true));

    expect(ledger.findLastCode("G003")).not.toBeNull();
    expect(ledger.lines()).toContain("2026-12-24;G003;SLG_MAGIC");
  });
});
