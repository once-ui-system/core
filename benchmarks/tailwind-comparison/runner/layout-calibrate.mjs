// Run the layout check (layout-check.mjs) on the accepted attempt of every run
// in a results folder, without regenerating anything: write, build, start,
// check at 1440 and 390 px. One line per run in <out>/layout.jsonl, the
// viewport screenshots in <out>/<task>/<arm>/<run>/.
//   node runner/layout-calibrate.mjs --results <dir> --out <dir> [--arms a,b] [--tasks 10,11]
import fs from "node:fs";
import path from "node:path";
import { layoutOnly } from "./gates.mjs";
import { armById, isMulti, taskById } from "./lib.mjs";

const arg = (k, d) => {
  const i = process.argv.indexOf(`--${k}`);
  return i > 0 ? process.argv[i + 1] : d;
};
const resultsDir = path.resolve(arg("results"));
const outRoot = path.resolve(arg("out"));
const onlyArms = arg("arms")?.split(",");
const onlyTasks = arg("tasks")?.split(",").map(Number);
const raw = path.join(resultsDir, "raw");
fs.mkdirSync(outRoot, { recursive: true });
const log = path.join(outRoot, "layout.jsonl");
const done = new Set(
  fs.existsSync(log)
    ? fs.readFileSync(log, "utf8").trim().split("\n").filter(Boolean).map((l) => {
        const j = JSON.parse(l);
        return `${j.task}/${j.arm}/${j.run}`;
      })
    : [],
);

for (const t of fs.readdirSync(raw).sort()) {
  const task = Number(t.slice(1));
  if (onlyTasks && !onlyTasks.includes(task)) continue;
  for (const armId of fs.readdirSync(path.join(raw, t)).sort()) {
    if (onlyArms && !onlyArms.includes(armId)) continue;
    for (const r of fs.readdirSync(path.join(raw, t, armId)).sort()) {
      if (done.has(`${t}/${armId}/${r}`)) continue;
      const dir = path.join(raw, t, armId, r);
      const statePath = path.join(dir, "run.json");
      if (!fs.existsSync(statePath)) continue;
      const s = JSON.parse(fs.readFileSync(statePath, "utf8"));
      if (s.status !== "accepted") continue;
      const n = s.accepted_attempt;
      let input;
      if (isMulti(taskById(task))) {
        const list = JSON.parse(fs.readFileSync(path.join(dir, `attempt-${n}.files.json`), "utf8")).files;
        input = Object.fromEntries(list.map((f) => [f, fs.readFileSync(path.join(dir, `attempt-${n}.files`, f), "utf8")]));
      } else {
        input = fs.readFileSync(path.join(dir, `attempt-${n}.tsx`), "utf8");
      }
      const t0 = Date.now();
      const out = path.join(outRoot, t, armId, r);
      const res = await layoutOnly(armById(armId).letter, input, out, task);
      const line = { task: t, arm: armId, run: r, attempt: n, ms: Date.now() - t0, ...res };
      fs.appendFileSync(log, `${JSON.stringify(line)}\n`);
      console.log(`${t}/${armId}/${r}: ${res.error ? `ERROR ${res.error.slice(0, 200)}` : `${res.defects.length} defects`} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      for (const d of res.defects ?? []) console.log(`   ${d.slice(0, 300)}`);
    }
  }
}
