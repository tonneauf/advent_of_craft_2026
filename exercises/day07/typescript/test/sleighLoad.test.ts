import { afterEach, describe, expect, it, vi } from "vitest";
import type { Gift } from "../src/gift";
import { printLoad } from "../src/sleighLoad";

function capture(gifts: Gift[], deers: number = 5): string {
  const spy = vi.spyOn(console, "log").mockImplementation(() => {});
  try {
    printLoad(gifts, deers);
    return spy.mock.calls.map((args) => args.join(" ") + "\n").join("");
  } finally {
    spy.mockRestore();
  }
}

describe("printLoad", () => {
  afterEach(() => vi.restoreAllMocks());

  it("lists each gift then reports OK", () => {
    const out = capture([{ name: "train", kg: 2.5 }, { name: "bike", kg: 12 }]);

    expect(out).toBe("train 2.5kg\nbike 12.0kg\nOK 14.5\n");
  });

  it("reports overload above the limit", () => {
    const out = capture([{ name: "piano", kg: 300 }, { name: "anvil", kg: 201 }]);

    expect(out).toBe("piano 300.0kg\nanvil 201.0kg\nOVERLOAD\n");
  });

  it("exactly the limit is still ok", () => {
    const out = capture([{ name: "piano", kg: 500 }]);

    expect(out).toBe("piano 500.0kg\nOK 500.0\n");
  });

	it("the limit depends on the number of deers, OVERLOAD", () => {
    const out = capture([{ name: "piano", kg: 300 }, { name: "anvil", kg: 101 }], 4);

    expect(out).toBe("piano 300.0kg\nanvil 101.0kg\nOVERLOAD\n");
	})

	it("the limit depends on the number of deers, OK", () => {
    const out = capture([{ name: "piano", kg: 200 }, { name: "anvil", kg: 101 }], 4);

    expect(out).toBe("piano 200.0kg\nanvil 101.0kg\nOK 301.0\n");
	})

	it("the limit depends on the number of deers, OK on the limit", () => {
    const out = capture([{ name: "piano", kg: 300 }, { name: "anvil", kg: 100 }], 4);

    expect(out).toBe("piano 300.0kg\nanvil 100.0kg\nOK 400.0\n");
	})
});
