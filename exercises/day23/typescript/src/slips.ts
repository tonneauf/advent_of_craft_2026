import type { Catalog } from "./catalog.ts";
import { key } from "./names.ts";
import type { Print } from "./output.ts";
import type { RunFolder } from "./runFolder.ts";

export class Slips {
  private readonly run: RunFolder;
  private readonly catalog: Catalog;

  constructor(run: RunFolder, catalog: Catalog) {
    this.run = run;
    this.catalog = catalog;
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

    this.run.write(this.run.slips, key(child, town),
      `child=${child}\ntown=${town}\ngift=${toy}\nworkshop=${workshop}\n`);

    out(`Stamped: ${toy} for ${child} (${town}), built by ${workshop}. ${price}.`);
    return 0;
  }
}
