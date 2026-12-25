import { existsSync } from "node:fs";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PostOfficeFixture } from "./postOfficeFixture.ts";

describe("audit", () => {
  let postOffice: PostOfficeFixture;
  beforeEach(() => {
    postOffice = new PostOfficeFixture();
  });
  afterEach(() => postOffice.dispose());

  it("an empty morning scores zero", async () => {
    expect(await postOffice.post("audit")).toBe(1);

    expect(postOffice.out).toContain("Score: 0/10");
  });

  it("reports whether the slip tool refuses what the binder forbids", async () => {
    await postOffice.post("audit");

    expect(postOffice.out).toContain("Gate: closed");
    expect(existsSync(postOffice.inRun("slips"))).toBe(false);
  });

  it("a slip for nobody in the inbox is reported", async () => {
    await postOffice.post("register", "lookup", "--name", "Hugo Petit", "--town", "Frostby");
    await postOffice.post("slip", "stamp", "--child", "Hugo Petit", "--town", "Frostby", "--gift", "kite", "--workshop", "toys-west");

    expect(await postOffice.post("audit")).toBe(1);

    expect(postOffice.out).toContain("1 slip(s) or pile entries match no letter at all.");
  });
});
