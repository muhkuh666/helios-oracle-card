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
- 🔎 **Zero entity hunting** – pick the Helios Oracle device, all sensors are found automatically
- 🎨 Visual editor with colours, auto/dark/light, German & English

<p align="center"><img src="images/preview-light.png" width="400" alt="Light theme with stacked planes"> <img src="images/preview-tomorrow.png" width="400" alt="Tomorrow"></p>

## Requirements
- [Helios Oracle](https://github.com/muhkuh666/helios-oracle) **0.4.0 or newer**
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
| `forecast_entity` | – | override: the site's *Power now* sensor |
| `title` | PV forecast | |
| `default_day` | `today` | `today`, `tomorrow`, `day_after` |
| `language` | `auto` | `auto`, `de`, `en` |
| `theme` | `auto` | `auto`, `dark`, `light` |
| `chart_height` | 220 | px |
| `auto_range` | true | show sun hours only |
| `show_header`, `show_day_tabs`, `show_stats`, `show_tiles`, `show_accuracy` | true | sections |
| `show_actual`, `show_planes` (false), `show_window`, `show_soc`, `show_now_line` | true | chart layers |
| `color_forecast`, `color_actual`, `color_window`, `color_soc` | | colours |
| `refresh_minutes` | 5 | reload history |

The battery tile and *full at* need the battery options of Helios Oracle (state of charge sensor + capacity).

☕ Like it? [Buy me a coffee](https://buymeacoffee.com/muhkuh666)

MIT © muhkuh666
