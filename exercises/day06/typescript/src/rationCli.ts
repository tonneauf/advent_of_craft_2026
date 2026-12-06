import { loadRoster } from "./roster.js";
import { dailyRationLitres } from "./rationCalculator.js";

/** Usage: ration <elf name> <workshop stock in litres>. Prints the ration, or a line starting with ERROR. */
export function runRation(args: string[], print: (line: string) => void): number {
  const fail = (message: string): number => {
    print(`ERROR: ${message}`);
    return 1;
  };

  if (args.length !== 2) return fail("usage: ration <elf name> <workshop stock in litres>");
  const [name, rawStock] = args;
  const { elves, workshops } = loadRoster();
  const elf = elves.find(e => e.name.toLowerCase() === name.toLowerCase());
  if (!elf) return fail(`unknown elf ${name}`);
  const workshop = workshops.find(w => w.name === elf.workshop);
  if (!workshop) throw new Error(`Unknown workshop ${elf.workshop}`);
  const stock = Number(rawStock);
  if (!/^[+-]?\d+$/.test(rawStock) || stock < 0 || stock > 2147483647) {
    return fail(`For input string: "${rawStock}"`);
  }

  try {
    print(dailyRationLitres(elf, workshop, stock).toFixed(1));
    return 0;
  } catch (error) {
    if (error instanceof RangeError) return fail(error.message);
    throw error;
  }
}
