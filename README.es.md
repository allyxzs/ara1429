# ARA 1429 — Lunar Base Planner

[English](README.md) · [Português](README.pt-BR.md) · [Español](README.es.md)

![demo](assets/demo.gif)

![logo](assets/logo.svg)

> Módulos, energía y blindaje de regolito para una base en el borde del cráter.

## Qué hace

Presupuesto de módulos, energía y blindaje de hábitat lunar — ARA 1429 (TypeScript, port 14290, 127.0.0.1 only).
Trilingual interface (EN/PT/ES, English default, saved preference).

## Salida de la demo (determinista, sin conexión)

```console
$ ./bin/ara1429 demo
{
  "input": {
    "power_supply_kw": 40,
    "shielding_target_t_per_module": 120,
    "modules": [
      {
        "name": "habitat",
        "mass_kg": 12000,
        "power_kw": 9,
        "shielding_t": 110
      },
      {
        "name": "lab",
        "mass_kg": 9000,
        "power_kw": 7,
        "shielding_t": 120
      },
      {
        "name": "greenhouse",
        "mass_kg": 6000,
        "power_kw": 8,
        "shielding_t": 60
      },
      {
        "name": "power_plant",
        "mass_kg": 8000,
        "power_kw": 3,
        "shielding_t": 90
      },
      {
        "name": "airlock",
        "mass_kg": 4000,
        "power_kw": 2,
        "shielding_t": 120
      }
    ]
  },
  "result": {
    "modules": [
      {
        "name": "habitat",
        "mass_kg": 12000,
        "power_kw": 9,
        "shielding_t": 110,
        "shielding_gap_t": 10,
        "shielding_ok": false
      },
      {
        "name": "lab",
        "mass_kg": 9000,
        "power_kw": 7,
        "shielding_t": 120,
        "shielding_gap_t": 0,
        "shielding_ok": true
      },
      {
        "name": "greenhouse",
        "mass_kg": 6000,
        "power_kw": 8,
        "shielding_t": 60,
        "shielding_gap_t": 60,
        "shielding_ok": false
      },
      {
        "name": "power_plant",
        "mass_kg": 8000,
        "power_kw": 3,
        "shielding_t": 90,
        "shielding_gap_t": 30,
        "shielding_ok": false
      },
      {
        "name": "airlock",
        "mass_kg": 4000,
        "power_kw": 2,
        "shielding_t": 120,
        "shielding_gap_t": 0,
        "shielding_ok": true
      }
    ],
    "module_count": 5,
    "total_mass_kg": 39000,
    "total_power_kw": 29,
    "power_supply_kw": 40,
    "power_margin_kw": 11,
    "shielding_pct": 40,
    "regolith_needed_t": 100,
    "excavation_days": 3.3,
    "warnings": [
      "habitat below shielding target by 10 t",
      "greenhouse below shielding target by 60 t",
      "power_plant below shielding target by 30 t"
    ],
    "assumptions": "shielding target t/module as given; regolith 1.5 t/m3, rover moves 20 m3/day"
  }
}
```

## Captura de la interfaz

![print](assets/print.png)

## Gráfico

![grafico](assets/grafico.svg)

## Cómo ejecutarlo

```console
./bin/ara1429 demo
./bin/ara1429 plan exemplo/base.json
./bin/ara1429 grafico assets/grafico.svg
./bin/ara1429 serve   # http://127.0.0.1:14290
./bin/ara1429 --version
```

## API

- `GET /api/health` → `{"ok":true,"agente":"ara1429","porta":14290}`
- `GET /api/demo` → demo input + result
- `POST /api/plan` → JSON body as in `exemplo/base.json`

## Pruebas

```console
make check
```

## Privacidad y límites

Local y privado: escucha solo en 127.0.0.1, sin llamadas de red, sin telemetría, solo biblioteca estándar. Ayuda de planificación con supuestos simplificados y declarados — no sustituye procedimientos profesionales, médicos, de ingeniería o de agencia espacial. Los datos de la demo son ficticios.

## Licencia

MIT © 2026 allyxzs — see [LICENSE](LICENSE).
