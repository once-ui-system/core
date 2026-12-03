// Re-make the screenshots of accepted runs whose gate folder has none (bench-v1
// kept its screenshots out of git). Re-runs the gates on the accepted attempt's
// files into attempt-N/, and leaves attempt-N.gates.json and run.json as they were.
//   node runner/regate-shots.mjs --results results/<run> [--arms shadcn-docs,...]
import fs from "node:fs";
import path from "node:path";
import { runGates } from "./gates.mjs";
import { armById, isMulti, taskById } from "./lib.mjs";

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const resultsDir = path.resolve(arg("results"));
const only = arg("arms")?.split(",");
const raw = path.join(resultsDir, "raw");
for (const t of fs.readdirSync(raw).sort()) {
  const task = Number(t.slice(1));
  for (const armId of fs.readdirSync(path.join(raw, t))) {
    if (only && !only.includes(armId)) continue;
    for (const r of fs.readdirSync(path.join(raw, t, armId))) {
      const dir = path.join(raw, t, armId, r);
      const statePath = path.join(dir, "run.json");
      if (!fs.existsSync(statePath)) continue;
      const s = JSON.parse(fs.readFileSync(statePath, "utf8"));
      if (s.status !== "accepted") continue;
      const n = s.accepted_attempt;
      const out = path.join(dir, `attempt-${n}`);
      if (fs.existsSync(out) && fs.readdirSync(out).some((f) => f.endsWith(".jpg"))) continue;
      let input;
      if (isMulti(taskById(task))) {
        const list = JSON.parse(fs.readFileSync(path.join(dir, `attempt-${n}.files.json`), "utf8")).files;
        input = Object.fromEntries(list.map((f) => [f, fs.readFileSync(path.join(dir, `attempt-${n}.files`, f), "utf8")]));
      } else {
        input = fs.readFileSync(path.join(dir, `attempt-${n}.tsx`), "utf8");
      }
      const t0 = Date.now();
      const res = await runGates(armById(armId).letter, input, out, task);
      const g = path.join(out, "gates.json");
      if (fs.existsSync(g)) fs.renameSync(g, path.join(out, "regate.json"));
      console.log(`${t}/${armId}/${r}: ${res.passed ? "PASS" : `FAIL (${res.failed_gate})`} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
    }
  }
}
