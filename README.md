<p align="center"><img src="images/preview.png" width="460" alt="Helios Oracle Card"></p>

# Helios Oracle Card

**Your PV forecast at a glance** – the companion card for the [Helios Oracle](https://github.com/muhkuh666/helios-oracle) integration: forecast vs. actual power, the best time window, your battery's charge curve and how good yesterday's forecast was.

🇩🇪 [Deutsche Anleitung](README.de.md)

[![hacs_badge](https://img.shields.io/badge/HACS-Custom-41BDF5.svg)](https://hacs.xyz)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-muhkuh666-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/muhkuh666)

## Features
- ☀️ **Forecast vs. actual** – forecast as an area, your measured PV power as a line, "now" marker and tooltip
- 📅 **Today / tomorrow / day after** – kWh, *so far*, *left* and peak power with time
- 🟩 **Best time window** – highlighted in the chart (great for dishwasher & washing machine)
- 🔋 **Battery** – today's state of charge, the forecast curve and *full at*
- 🧱 **Planes stacked** (optional) – see which roof delivers what
- 🎯 **Forecast error yesterday** per plane – green / amber / red
- 📊 **Forecast range** – pessimistic / optimistic band around the curve and as "Range" in the key figures
- 🏠 **Household consumption** – the learned load profile as a dashed line, so you see where the surplus is
- 🕐 **Energy clock** – 48 h ring (today on the right, tomorrow on the left) or 24 h dial (the next 24 hours from now) – switch with the "24 h / 48 h" button or `clock_hours` showing when the battery charges from the sun, discharges, feeds in or the house draws from the grid; −15 / Now / +15 or tap the ring to look at any time, with state of charge, solar, load and the next change
- 🗓️ **Week tab** – forecast vs. actual of the last 7 days plus the next 3 days with range, deviation per day and on average
- 🗺️ **Sky tab** – the learned sky map of every plane (where shading costs yield)
- 🧩 **Compact layout** – one line with today's kWh, time window, battery and sparkline
- 👆 **Tap actions** – tap the time window to start a script (with confirmation), tap a tile to open its details
- 🔎 **Zero entity hunting** – pick the Helios Oracle device, all sensors are found automatically
- 🎨 Visual editor with colours, auto/dark/light, German & English

<p align="center"><img src="images/preview-clock.png" width="400" alt="Energy clock 48 h"> <img src="images/preview-clock-24.png" width="400" alt="Energy clock 24 h"></p>
<p align="center"><img src="images/preview-week.png" width="400" alt="Week"> <img src="images/preview-sky.png" width="400" alt="Sky map"></p>
<p align="center"><img src="images/preview-light.png" width="400" alt="Light theme with stacked planes"> <img src="images/preview-tomorrow.png" width="400" alt="Tomorrow"></p>
<p align="center"><img src="images/preview-compact.png" width="460" alt="Compact layout"></p>

## Requirements
- [Helios Oracle](https://github.com/muhkuh666/helios-oracle) **0.6.0 or newer** for the energy clock; 0.4.0 / 0.5.0 work without it
- Optional: a sensor with your total PV power (W/kW) for the actual curve, and your battery state of charge (%)

## Installation
1. HACS → ⋮ → *Custom repositories* → `https://github.com/muhkuh666/helios-oracle-card`, type **Dashboard**
2. Install **Helios Oracle Card**, reload the browser
3. Dashboard → *Add card* → **Helios Oracle Card**

## Configuration
Everything can be set in the visual editor. YAML example:

```yaml
type: custom:helios-oracle-card
device: 0123456789abcdef          # Helios Oracle site device (picked in the editor)
actual_entity: sensor.pv_power    # optional – actual curve and "so far"
soc_entity: sensor.battery_soc    # optional – today's charge history
show_planes: true
```

| Option | Default | |
|---|---|---|
| `device` | first Helios Oracle site | the site device – sensors are found automatically |
| `actual_entity` | – | total PV power (W/kW) |
| `soc_entity` | – | battery state of charge (%) |
| `price_entity` | – | current electricity price, shown in the energy clock |
| `forecast_entity` | – | override: the site's *Power now* sensor |
| `window_script` | – | script started from the time window (variables `window_start`, `window_end`, `surplus_kwh`, `pv_kwh`) |
| `title` | PV forecast | |
| `layout` | `full` | `full`, `compact` |
| `default_day` | `today` | `today`, `tomorrow`, `day_after`, `clock`, `week`, `sky` |
| `clock_hours` | 48 | energy clock: `48` (today + tomorrow) or `24` (next 24 hours) |
| `language` | `auto` | `auto`, `de`, `en` |
| `theme` | `auto` | Colour scheme: `auto` (HA theme), `light`, `dark`, `gold`, `aurora`, `ember`, `inferno`, `muspel`, `frost` (light), `glacier` (blue frost), `midnight` – applies to this card only |
| `chart_height` | 220 | px |
| `auto_range` | true | show sun hours only |
| `show_header`, `show_day_tabs`, `show_stats`, `show_tiles`, `show_accuracy`, `show_clock_tab`, `show_week_tab`, `show_sky_tab` | true | sections |
| `show_actual`, `show_band`, `show_load`, `show_planes` (false), `show_window`, `show_soc`, `show_now_line` | true | chart layers |
| `color_forecast`, `color_actual`, `color_window`, `color_soc`, `color_load` | | colours |
| `refresh_minutes` | 5 | reload history |

### Starting an appliance in the best time window
Tap the window in the chart or its tile → confirm → your script runs with the window as variables. Example that waits for the window to begin:

```yaml
script:
  dishwasher_in_window:
    fields: { window_start: {}, window_end: {} }
    sequence:
      - wait_template: "{{ now() >= as_datetime(window_start) }}"
        timeout: "12:00:00"
      - action: switch.turn_on
        target: { entity_id: switch.dishwasher }
```

The week tab uses the long-term statistics of your PV power sensor (it needs `state_class: measurement`) and the history of *Energy today*.

The battery tile and *full at* need the battery options of Helios Oracle (state of charge sensor + capacity).

☕ Like it? [Buy me a coffee](https://buymeacoffee.com/muhkuh666)

MIT © muhkuh666
