import { readFileSync } from "node:fs";
import { chartSvg, demo, planBase } from "./base.ts";
import { serve } from "./servidor.ts";
const args = process.argv.slice(2).filter((x) => !x.startsWith("--lang"));
const cmd = args[0] ?? "--help";
try {
  if (cmd === "--version") console.log("ara1429 1.0.0");
  else if (cmd === "demo") console.log(JSON.stringify(demo(), null, 2));
  else if (cmd === "plan") {
    const text = args[1] ? readFileSync(args[1], "utf-8") : readFileSync(0, "utf-8");
    console.log(JSON.stringify(planBase(JSON.parse(text)), null, 2));
  } else if (cmd === "grafico") process.stdout.write(chartSvg());
  else if (cmd === "serve") serve();
  else console.log("ARA 1429 Lunar Base Planner\nusage: ara1429 demo|plan <file.json>|grafico|serve|--version");
} catch (e) {
  console.error(JSON.stringify({ error: String((e as Error).message) }));
  process.exit(1);
}
