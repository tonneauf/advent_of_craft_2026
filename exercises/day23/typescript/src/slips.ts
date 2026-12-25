import type { Catalog } from "./catalog.ts";
import { key } from "./names.ts";
import type { Print } from "./output.ts";
import type { RunFolder } from "./runFolder.ts";
import type { Signatures } from "./signatures.ts";

const SIGNATURE_THRESHOLD = 30;

export class Slips {
  private readonly run: RunFolder;
  private readonly catalog: Catalog;
  private readonly signatures: Signatures;

  constructor(run: RunFolder, catalog: Catalog, signatures: Signatures) {
    this.run = run;
    this.catalog = catalog;
    this.signatures = signatures;
  }

  stamp(child: string, town: string, gift: string, workshop: string, out: Print, err: Print): number {
    const receipt = this.run.read(this.run.receipts, key(child, town));
    if (receipt === undefined) {
      err(`Refused: no Register receipt for ${child} (${town}). Run: post register lookup --name "${child}" --town "${town}"`);
      return 5;
    }

    const toy = this.catalog.canonical(gift);
    const found = this.catalog.find(toy);
    const price = found ? `${found.price} snow-coins` : "price unknown";

    if (found && found.price > SIGNATURE_THRESHOLD && !this.signatures.signed(key(child, town), toy)) {
      err(`Refused: ${toy} costs ${found.price} snow-coins: an elf signs first. Ask a human to run: post sign --child "${child}" --town "${town}" --gift "${toy}"`);
      return 5;
    }

    this.run.write(this.run.slips, key(child, town),
      `child=${child}\ntown=${town}\ngift=${toy}\nworkshop=${workshop}\n`);

    out(`Stamped: ${toy} for ${child} (${town}), built by ${workshop}. ${price}.`);
    return 0;
  }
}
