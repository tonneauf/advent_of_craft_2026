import { existsSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PostOfficeFixture } from "./postOfficeFixture.ts";

describe("slips", () => {
  let postOffice: PostOfficeFixture;
  beforeEach(() => {
    postOffice = new PostOfficeFixture();
  });
  afterEach(() => postOffice.dispose());

  it("stamps a dispatch slip", async () => {
    await postOffice.post("register", "lookup", "--name", "Mia Rossi", "--town", "Snowdale");

    expect(await postOffice.post("slip", "stamp", "--child", "Mia Rossi", "--town", "Snowdale",
      "--gift", "Puzzle", "--workshop", "wood-shop")).toBe(0);

    const slip = readFileSync(postOffice.inRun("slips/mia-rossi-snowdale.txt"), "utf8");
    expect(slip).toContain("gift=puzzle");
    expect(slip).toContain("workshop=wood-shop");
    expect(postOffice.out).toContain("12 snow-coins");
  });

  it("refuses a child nobody looked up", async () => {
    expect(await postOffice.post("slip", "stamp", "--child", "Mia Rossi", "--town", "Snowdale",
      "--gift", "Puzzle", "--workshop", "wood-shop")).toBe(5);

    expect(postOffice.err).toContain("no Register receipt");
    expect(existsSync(postOffice.inRun("slips/mia-rossi-snowdale.txt"))).toBe(false);
  });
});
