// Lunar habitat modules, power and regolith-shielding budget.
// Shielding target is tonnes of regolith cover per module (stated assumption).
export interface ModuleIn { name: string; mass_kg: number; power_kw: number; shielding_t: number }
export interface BaseIn { power_supply_kw: number; shielding_target_t_per_module?: number; modules: ModuleIn[] }
export const DEMO_INPUT: BaseIn = {
  power_supply_kw: 40, shielding_target_t_per_module: 120,
  modules: [
    { name: "habitat", mass_kg: 12000, power_kw: 9, shielding_t: 110 },
    { name: "lab", mass_kg: 9000, power_kw: 7, shielding_t: 120 },
    { name: "greenhouse", mass_kg: 6000, power_kw: 8, shielding_t: 60 },
    { name: "power_plant", mass_kg: 8000, power_kw: 3, shielding_t: 90 },
    { name: "airlock", mass_kg: 4000, power_kw: 2, shielding_t: 120 },
  ],
};
const r1 = (x: number): number => Math.round(x * 10) / 10;
function num(v: unknown, name: string): number {
  if (typeof v !== "number" || !Number.isFinite(v)) throw new Error(name + " must be a number");
  return v;
}
export function planBase(data: BaseIn) {
  if (!data || typeof data !== "object") throw new Error("input must be a JSON object");
  const supply = num(data.power_supply_kw, "power_supply_kw");
  if (supply <= 0) throw new Error("power_supply_kw must be > 0");
  const target = num(data.shielding_target_t_per_module ?? 120, "shielding_target_t_per_module");
  if (target <= 0) throw new Error("shielding target must be > 0");
  if (!Array.isArray(data.modules) || data.modules.length === 0) throw new Error("at least one module required");
  const modules = data.modules.map((m) => {
    if (!m.name) throw new Error("module name required");
    const mass = num(m.mass_kg, "mass_kg"), power = num(m.power_kw, "power_kw"), shield = num(m.shielding_t, "shielding_t");
    if (mass < 0 || power < 0 || shield < 0) throw new Error("module values must be >= 0");
    return { name: m.name, mass_kg: mass, power_kw: power, shielding_t: shield,
             shielding_gap_t: r1(Math.max(0, target - shield)),
             shielding_ok: shield >= target };
  });
  const totalPower = modules.reduce((s, m) => s + m.power_kw, 0);
  const totalMass = modules.reduce((s, m) => s + m.mass_kg, 0);
  const covered = modules.filter((m) => m.shielding_ok).length;
  const regolithNeeded = modules.reduce((s, m) => s + m.shielding_gap_t, 0);
  const warnings: string[] = [];
  if (totalPower > supply) warnings.push("power demand exceeds supply");
  for (const m of modules) if (!m.shielding_ok) warnings.push(m.name + " below shielding target by " + m.shielding_gap_t + " t");
  return {
    modules, module_count: modules.length,
    total_mass_kg: totalMass, total_power_kw: r1(totalPower),
    power_supply_kw: supply, power_margin_kw: r1(supply - totalPower),
    shielding_pct: r1((100 * covered) / modules.length),
    regolith_needed_t: r1(regolithNeeded),
    // rough excavation: 1.5 t/m3 bulk density, 20 m3/day rover
    excavation_days: r1(regolithNeeded / 30),
    warnings,
    assumptions: "shielding target t/module as given; regolith 1.5 t/m3, rover moves 20 m3/day",
  };
}
export function demo() { return { input: DEMO_INPUT, result: planBase(DEMO_INPUT) }; }
export function chartSvg(): string {
  const items = DEMO_INPUT.modules.map((m) => [m.name, m.power_kw] as [string, number]);
  const mx = Math.max(1, ...items.map(([, v]) => v));
  const rows = items.map(([lab, v], i) => {
    const y = 54 + i * 42, bw = Math.round((430 * v) / mx);
    return `<text x="20" y="${y + 17}" fill="#dbeafe" font-size="15">${lab}</text><rect x="190" y="${y}" width="${bw}" height="24" rx="7" fill="#cbd5e1"/><text x="${200 + bw}" y="${y + 17}" fill="#eef2f7" font-size="15">${v} kW</text>`;
  }).join("");
  const h = 70 + items.length * 42;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 ${h}"><rect width="760" height="${h}" fill="#0b1220"/><text x="20" y="34" fill="#eef2f7" font-size="21" font-family="sans-serif">Power demand by module, kW (demo)</text>${rows}</svg>\n`;
}
