/* test-node.js — the entry point a checker looks for.
 *
 * The package is ESM (`"type": "module"` in package.json), so this file is ESM too: a CommonJS
 * runner here dies on `require is not defined`, which is how the first version of this fix broke
 * this repository instead of fixing it.
 *
 * The suites are the files under `tests/`. This runs them, adds their counts up and prints the
 * total in the fleet's own shape, which is what makes the number the README states checkable.
 */
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SUITES = ["run.mjs", "extended.mjs"];
let passed = 0, failed = 0, broke = 0;

for (const name of SUITES) {
  const run = spawnSync(process.execPath, [path.join(HERE, "tests", name)], { encoding: "utf8", timeout: 300000 });
  const out = String(run.stdout || "") + String(run.stderr || "");
  /* The suites print "75 passed · 0 failed · 75 assertions" — not "N/M assertions passed", which is
   * what this runner looked for, so a green run counted 0 and the README said so. */
  const re = /(\d+) passed · (\d+) failed · (\d+) assertions/g;
  let m;
  while ((m = re.exec(out))) { passed += Number(m[1]); failed += Number(m[2]); }
  if (run.status !== 0) {
    broke++;
    console.error(name + " exited " + run.status);
    console.error(out.trim().split("\n").slice(-3).join("\n"));
  }
}
console.log("\n" + passed + " passed, " + (failed + broke) + " failed");
process.exit(failed === 0 && broke === 0 ? 0 : 1);
