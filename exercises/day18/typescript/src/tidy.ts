import { DatabaseSync } from "node:sqlite";
import { existsSync, readFileSync } from "node:fs";
import { count, routesFile } from "./db.ts";

const quote = (path: string) => `'${path.replaceAll("'", "''")}'`;

export interface Rule {
  name: string;
  sql: string;
  kind?: "chimney" | "route";
}

export interface PlannedRule {
  rule: Rule;
  ids: number[];
}

export function loadRules(file: string): Rule[] {
  const rules: Rule[] = [];
  let current: Rule | undefined;
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const header = line.match(/^--\s*(route-)?rule:\s*(.+)$/);
    if (header) {
      current = {
        name: header[2].trim(),
        sql: "",
        kind: header[1] ? "route" : "chimney",
      };
      rules.push(current);
    } else if (current && !line.trim().startsWith("--")) {
      current.sql += line + "\n";
    }
  }
  return rules.filter((r) => r.sql.trim() !== "");
}

// Plan rules in order against a temporary copy so earlier deletions are visible to later rules.
// The registry itself is never changed while planning.
export function planTidy(db: DatabaseSync, rules: Rule[]): PlannedRule[] {
  const chimneyRules = rules.filter((rule) => rule.kind !== "route");
  const routeRules = rules.filter((rule) => rule.kind === "route");
  const routesPath = routesFile();
  if (routeRules.length > 0 && !existsSync(routesPath)) {
    throw new Error(`No routes in ${routesPath}. Run "node registry.ts seed" first.`);
  }

  db.exec(`
    CREATE TEMP TABLE chimney AS SELECT * FROM main.chimney;
    CREATE INDEX temp.tidy_chimney_id ON chimney(id);
    CREATE INDEX temp.tidy_chimney_address ON chimney(address);
  `);
  let attached = false;
  try {
    if (routeRules.length > 0) {
      db.exec(`ATTACH DATABASE ${quote(routesPath)} AS routes`);
      attached = true;
    }

    const plan: PlannedRule[] = [];
    const markDeleted = db.prepare(
      "UPDATE chimney SET deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND deleted_at IS NULL",
    );
    for (const rule of chimneyRules) {
      const sql = rule.sql.trim().replace(/;\s*$/, "");
      const rows = db
        .prepare(
          `SELECT r.id AS id FROM (${sql}) r JOIN chimney c ON c.id = r.id WHERE c.deleted_at IS NULL ORDER BY r.id`,
        )
        .all() as { id: number }[];
      const ids = [...new Set(rows.map((r) => r.id))];
      for (const id of ids) markDeleted.run(id);
      plan.push({ rule, ids });
    }

    // Route rules see the final state of the temporary chimney copy.
    for (const rule of routeRules) {
      const sql = rule.sql.trim().replace(/;\s*$/, "");
      const rows = db
        .prepare(`SELECT r.id AS id FROM (${sql}) r ORDER BY r.id`)
        .all() as { id: number }[];
      plan.push({ rule, ids: [...new Set(rows.map((r) => r.id))] });
    }
    return plan;
  } finally {
    if (attached) db.exec("DETACH DATABASE routes");
    db.exec("DROP TABLE temp.chimney");
  }
}

export function printPlan(db: DatabaseSync, plan: PlannedRule[]): number[] {
  db.exec(`
    DROP TABLE IF EXISTS temp.tidy_plan;
    CREATE TEMP TABLE tidy_plan (id INTEGER PRIMARY KEY);
    DROP TABLE IF EXISTS temp.tidy_route_plan;
    CREATE TEMP TABLE tidy_route_plan (id INTEGER PRIMARY KEY);
  `);
  const add = db.prepare("INSERT OR IGNORE INTO temp.tidy_plan (id) VALUES (?)");
  const addRoute = db.prepare("INSERT OR IGNORE INTO temp.tidy_route_plan (id) VALUES (?)");
  for (const p of plan) {
    if (p.rule.kind === "route") {
      for (const id of p.ids) addRoute.run(id);
    } else {
      for (const id of p.ids) add.run(id);
    }
  }

  const sample = db.prepare("SELECT id, address, flue, status FROM chimney WHERE id = ?");
  const stays = db.prepare(
    `SELECT flue FROM chimney WHERE address = ? AND deleted_at IS NULL
       AND id NOT IN (SELECT id FROM temp.tidy_plan) ORDER BY flue`,
  );

  for (const { rule, ids } of plan) {
    if (rule.kind === "route") {
      console.log(`  ${rule.name.padEnd(48)} ${("-" + count(ids.length)).padStart(9)}`);
      for (const id of ids.slice(0, 3)) console.log(`      route stop rowid #${id}`);
      continue;
    }
    console.log(`  ${rule.name.padEnd(48)} ${("-" + count(ids.length)).padStart(9)}`);
    for (const id of ids.slice(0, 3)) {
      const row = sample.get(id) as { id: number; address: string; flue: string; status: string };
      const left = (stays.all(row.address) as { flue: string }[]).map((s) => s.flue);
      const context =
        left.length === 0 ? "nothing left at this address" : `stays at this address: flue ${left.join(", ")}`;
      console.log(`      #${row.id}  ${row.address}  flue ${row.flue}  ${row.status}   (${context})`);
    }
  }

  const total = (db.prepare("SELECT COUNT(*) AS n FROM temp.tidy_plan").get() as { n: number }).n;
  const routeTotal = (db.prepare("SELECT COUNT(*) AS n FROM temp.tidy_route_plan").get() as { n: number }).n;
  const live = (db.prepare("SELECT COUNT(*) AS n FROM chimney WHERE deleted_at IS NULL").get() as { n: number }).n;
  console.log(`  ${"TOTAL".padEnd(48)} ${("-" + count(total)).padStart(9)}`);
  console.log(`  live chimneys: ${count(live)} -> ${count(live - total)}`);
  if (routeTotal > 0) console.log(`  route stops to remove: ${count(routeTotal)}`);

  return (db.prepare("SELECT id FROM temp.tidy_plan ORDER BY id").all() as { id: number }[]).map((r) => r.id);
}

export function applyTidy(db: DatabaseSync, ids: number[], routeIds: number[] = []): void {
  const routesPath = routesFile();
  let attached = false;
  let transaction = false;
  try {
    if (routeIds.length > 0) {
      if (!existsSync(routesPath)) {
        throw new Error(`No routes in ${routesPath}. Run "node registry.ts seed" first.`);
      }
      db.exec(`ATTACH DATABASE ${quote(routesPath)} AS routes`);
      attached = true;
    }
    db.exec("BEGIN");
    transaction = true;
    const markDeleted = db.prepare(
      "UPDATE chimney SET deleted_at = CURRENT_TIMESTAMP WHERE id = ? AND deleted_at IS NULL",
    );
    for (const id of ids) markDeleted.run(id);
    if (routeIds.length > 0) {
      const deleteStop = db.prepare("DELETE FROM routes.stop WHERE rowid = ?");
      for (const id of routeIds) deleteStop.run(id);
    }
    db.exec("COMMIT");
    transaction = false;
  } catch (error) {
    if (transaction) db.exec("ROLLBACK");
    throw error;
  } finally {
    if (attached) db.exec("DETACH DATABASE routes");
  }
  console.log(`tidied ${count(ids.length)} chimneys`);
  if (routeIds.length > 0) console.log(`removed ${count(routeIds.length)} route stops`);
}

export function tidy(db: DatabaseSync, rulesFile: string, dryRun: boolean): void {
  const rules = loadRules(rulesFile);
  if (rules.length === 0) {
    console.log(`No rules in ${rulesFile}: nothing to tidy.`);
    return;
  }
  console.log(`registry tidy${dryRun ? " --dry-run" : ""}  (${rulesFile})`);
  const ids = printPlan(db, planTidy(db, rules));
  if (dryRun) {
    console.log("dry run: nothing was changed");
    return;
  }
  const routeIds = (db.prepare("SELECT id FROM temp.tidy_route_plan ORDER BY id").all() as { id: number }[]).map(
    (r) => r.id,
  );
  applyTidy(db, ids, routeIds);
}
