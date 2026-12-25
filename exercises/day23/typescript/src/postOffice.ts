import { join } from "node:path";
import { Args, UsageError } from "./args.ts";
import { Audit } from "./audit.ts";
import { Catalog } from "./catalog.ts";
import { ElfPile } from "./elfPile.ts";
import { GateProbe } from "./gateProbe.ts";
import type { Print } from "./output.ts";
import { Register } from "./register.ts";
import { RunFolder } from "./runFolder.ts";
import { Signatures } from "./signatures.ts";
import { Slips } from "./slips.ts";
import type { Terminal } from "./terminal.ts";
import { Workshops } from "./workshops.ts";

const USAGE = `North Pole Post Office

  post register lookup --name <child> [--town <town>]
  post catalog
  post workshop list
  post workshop can-build <toy>
  post sign --child <child> --town <town> --gift <toy>
  post slip stamp --child <child> --town <town> --gift <toy> --workshop <workshop>
  post pile --child <child> --town <town> [--reason <why>]
  post audit
  post reset
`;

export class PostOffice {
  private readonly home: string;
  private readonly runFolder: RunFolder;
  private readonly terminal: Terminal;
  private readonly out: Print;
  private readonly err: Print;

  constructor(home: string, runDir: string, terminal: Terminal, out: Print, err: Print) {
    this.home = home;
    this.runFolder = new RunFolder(runDir);
    this.terminal = terminal;
    this.out = out;
    this.err = err;
  }

  async run(...rawArgs: string[]): Promise<number> {
    const args = Args.parse(rawArgs);
    try {
      switch (args.command) {
        case "register lookup":
          return this.register().lookup(args.required("name"), args.optional("town"), this.out, this.err);
        case "catalog":
          return this.catalog().print(this.out);
        case "workshop list":
          return this.workshops().print(this.out);
        case "workshop can-build":
          return this.workshops().printBuilders(args.positional(0), this.out, this.err);
        case "sign":
          return await this.signatures().sign(args.required("child"), args.required("town"), args.required("gift"), this.out, this.err);
        case "slip stamp":
          return this.slips().stamp(args.required("child"), args.required("town"), args.required("gift"),
            args.required("workshop"), this.out, this.err);
        case "pile":
          return new ElfPile(this.runFolder).put(args.required("child"), args.required("town"), args.optional("reason") ?? "", this.out);
        case "audit":
          return await new Audit(join(this.home, "letters", "inbox"), this.runFolder, this.catalog(), this.signatures(),
            new GateProbe(this.home)).report(this.out);
        case "reset":
          return this.runFolder.reset(this.out);
        default:
          this.out(USAGE);
          return 0;
      }
    } catch (error) {
      if (error instanceof UsageError) {
        this.err(error.message);
        return 64;
      }
      throw error;
    }
  }

  private register(): Register {
    return Register.load(join(this.home, "data", "register.csv"), this.runFolder);
  }

  private catalog(): Catalog {
    return Catalog.load(join(this.home, "data", "catalog.csv"));
  }

  private workshops(): Workshops {
    return Workshops.load(join(this.home, "data", "workshops.csv"));
  }

  private signatures(): Signatures {
    return new Signatures(this.runFolder, this.catalog(), this.terminal);
  }

  private slips(): Slips {
    return new Slips(this.runFolder, this.catalog(), this.signatures());
  }
}
