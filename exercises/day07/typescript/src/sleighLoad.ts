import type { Gift } from "./gift";

export function printLoad(gifts: Gift[], reindeerCount: number): void {
  let total = 0;
  for (const g of gifts) {
    total += g.kg;
    console.log(g.name + " " + format(g.kg) + "kg");
  }
  if (total > 100 * reindeerCount) {
    console.log("OVERLOAD");
  } else {
    console.log("OK " + format(total));
  }
}

function format(value: number): string {
  return Number.isInteger(value) ? value.toFixed(1) : String(value);
}
