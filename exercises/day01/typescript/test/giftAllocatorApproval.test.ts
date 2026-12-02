import { verify } from "approvals/lib/Providers/Jest/JestApprovals";
import { GiftAllocator } from "../src/giftAllocator.ts";

test("allocation matches approved baseline", () => {
  const allocator = new GiftAllocator();

  let report = "";
  report += allocator.allocate('Alice', 12, false);
  report += '\n' + allocator.allocate('Bob', 15, false);
  report += '\n' + allocator.allocate('Chris', 14, true);
  report += '\n' + allocator.allocate('Timmy', 16, false);
  report += '\n' + allocator.allocate('Timmy', 16, true);
  report += '\n' + allocator.allocate('Timmy', 9, false);
  report += '\n' + allocator.allocate('Tim', 9, true);
  report += '\n' + allocator.allocate('Timmy', 9, true);
  report += '\n' + GiftAllocator.totalGifts;

  verify(report);
});
