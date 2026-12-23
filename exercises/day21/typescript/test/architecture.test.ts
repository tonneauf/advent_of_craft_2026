import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("architecture", () => {
  it("keeps water distribution layers separated", () => {
    const root = join(process.cwd(), "src");
    const domainFiles = sourceFiles(join(root, "domain"));
    const applicationFiles = sourceFiles(join(root, "application"));
    const primaryAdapterFiles = sourceFiles(join(root, "api"));
    const secondaryAdapterFiles = sourceFiles(join(root, "infrastructure"));
    const dashboardFiles = sourceFiles(join(root, "dashboard"));

    expect(importsFrom(domainFiles).some((path) =>
      path.startsWith("../application")
      || path.startsWith("../api")
      || path.startsWith("../infrastructure"),
    )).toBe(false);
    expect(importsFrom(applicationFiles).some((path) =>
      path.startsWith("../api")
      || path.startsWith("../infrastructure"),
    )).toBe(false);
    expect(importsFrom(primaryAdapterFiles).some((path) =>
      path.startsWith("../infrastructure"),
    )).toBe(false);
    expect(importsFrom(secondaryAdapterFiles).some((path) =>
      path.startsWith("../api"),
    )).toBe(false);
    expect(importsFrom(dashboardFiles).some((path) =>
      path.startsWith("../../domain"),
    )).toBe(false);
  });
});

function sourceFiles(directory: string): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      return sourceFiles(path);
    }
    return entry.isFile() && entry.name.endsWith(".ts") ? [path] : [];
  });
}

function importsFrom(files: readonly string[]): string[] {
  const moduleSpecifier = /\b(?:from\s*|import\s*\(\s*|require\s*\(\s*)["']([^"']+)["']/g;
  return files.flatMap((file) =>
    Array.from(readFileSync(file, "utf8").matchAll(moduleSpecifier), (match) => match[1]),
  );
}
