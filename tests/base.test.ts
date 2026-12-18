import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { chartSvg, demo, planBase, DEMO_INPUT } from "../src/base.ts";
import { PAGINA } from "../src/pagina.ts";
import { criarServidor } from "../src/servidor.ts";

test("demo power and shielding", () => {
  const r = demo().result;
  assert.equal(r.total_power_kw, 29);
  assert.equal(r.power_margin_kw, 11);
  assert.equal(r.shielding_pct, 40);
  assert.equal(r.regolith_needed_t, 100);
  assert.equal(r.total_mass_kg, 39000);
});
test("overpowered base warns", () => {
  const r = planBase({ power_supply_kw: 5, modules: DEMO_INPUT.modules });
  assert.ok(r.warnings.some((w) => w.includes("exceeds")));
  assert.ok(r.power_margin_kw < 0);
});
test("validation", () => {
  assert.throws(() => planBase({ power_supply_kw: 0, modules: DEMO_INPUT.modules }));
  assert.throws(() => planBase({ power_supply_kw: 10, modules: [] }));
  assert.throws(() => planBase({ power_supply_kw: 10, modules: [{ name: "x", mass_kg: -1, power_kw: 1, shielding_t: 1 }] }));
});
test("chart deterministic", () => {
  assert.equal(chartSvg(), chartSvg());
  assert.ok(chartSvg().includes("<svg"));
});
test("page trilingual", () => {
  for (const s of ['"en"', '"pt"', '"es"', 'data-l="en"', 'data-l="pt"', 'data-l="es"', "localStorage", "ara1429-lang"])
    assert.ok(PAGINA.includes(s), s);
  for (const k of ['"run":', '"input":', '"result":', '"m0":', '"m1":', '"m2":'])
    assert.equal(PAGINA.split(k).length - 1, 3, k);
});
test("readmes link each other", () => {
  for (const f of ["README.md", "README.pt-BR.md", "README.es.md"]) {
    const txt = readFileSync(new URL("../" + f, import.meta.url), "utf-8");
    for (const o of ["README.md", "README.pt-BR.md", "README.es.md"]) assert.ok(txt.includes(o), f + " -> " + o);
  }
});
test("api health/demo/plan", async () => {
  const srv = criarServidor();
  await new Promise<void>((resolve) => srv.listen(0, "127.0.0.1", resolve));
  const port = (srv.address() as { port: number }).port;
  try {
    const h = await (await fetch(`http://127.0.0.1:${port}/api/health`)).json();
    assert.deepEqual(h, { ok: true, agente: "ara1429", porta: 14290 });
    const d = await (await fetch(`http://127.0.0.1:${port}/api/demo`)).json();
    assert.equal(d.result.module_count, 5);
    const p = await (await fetch(`http://127.0.0.1:${port}/api/plan`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(DEMO_INPUT),
    })).json();
    assert.equal(p.total_power_kw, 29);
  } finally { srv.close(); }
});
