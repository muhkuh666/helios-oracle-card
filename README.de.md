<p align="center"><img src="images/preview.png" width="460" alt="Helios Oracle Card"></p>

# Helios Oracle Card

**Deine PV-Prognose auf einen Blick** – die passende Karte zur Integration [Helios Oracle](https://github.com/muhkuh666/helios-oracle): Prognose gegen Ist-Leistung, bestes Zeitfenster, Ladekurve der Batterie und wie gut die Prognose gestern war.

🇬🇧 [English](README.md)

## Funktionen
- ☀️ **Prognose gegen Ist** – Prognose als Fläche, gemessene PV-Leistung als Linie, Jetzt-Markierung und Tooltip
- 📅 **Heute / Morgen / Übermorgen** – kWh, *bisher*, *noch* und Spitzenleistung mit Uhrzeit
- 🟩 **Bestes Zeitfenster** – im Diagramm markiert (ideal für Spül- und Waschmaschine)
- 🔋 **Batterie** – Ladestand heute, Prognosekurve und *voll um*
- 🧱 **Flächen gestapelt** (optional) – welches Dach liefert was
- 🎯 **Abweichung gestern** je Fläche – grün / gelb / rot
- 🔎 **Keine Entity-Suche** – Helios-Oracle-Gerät wählen, alle Sensoren werden automatisch gefunden
- 🎨 Grafischer Editor mit Farben, Automatisch/Dunkel/Hell, Deutsch & Englisch

<p align="center"><img src="images/preview-light.png" width="400" alt="Hell mit gestapelten Flächen"> <img src="images/preview-tomorrow.png" width="400" alt="Morgen"></p>

## Voraussetzungen
- [Helios Oracle](https://github.com/muhkuh666/helios-oracle) **ab 0.4.0**
- Optional: ein Sensor mit der gesamten PV-Leistung (W/kW) für die Ist-Kurve und der Batterie-Ladestand (%)

## Installation
1. HACS → ⋮ → *Benutzerdefinierte Repositories* → `https://github.com/muhkuh666/helios-oracle-card`, Typ **Dashboard**
2. **Helios Oracle Card** installieren, Browser neu laden
3. Dashboard → *Karte hinzufügen* → **Helios Oracle Card**

## Einrichtung
Alles ist im grafischen Editor einstellbar. YAML-Beispiel:

```yaml
type: custom:helios-oracle-card
device: 0123456789abcdef          # Helios-Oracle-Anlagengerät (im Editor wählen)
actual_entity: sensor.pv_leistung # optional – Ist-Kurve und „bisher“
soc_entity: sensor.batterie_soc   # optional – Ladestand-Verlauf heute
show_planes: true
```

| Option | Standard | |
|---|---|---|
| `device` | erste Helios-Oracle-Anlage | Anlagengerät – Sensoren werden automatisch gefunden |
| `actual_entity` | – | gesamte PV-Leistung (W/kW) |
| `soc_entity` | – | Batterie-Ladestand (%) |
| `forecast_entity` | – | Überschreibt den Sensor *Leistung jetzt* der Anlage |
| `title` | PV-Prognose | |
| `default_day` | `today` | `today`, `tomorrow`, `day_after` |
| `language` | `auto` | `auto`, `de`, `en` |
| `theme` | `auto` | `auto`, `dark`, `light` |
| `chart_height` | 220 | px |
| `auto_range` | true | nur Sonnenstunden zeigen |
| `show_header`, `show_day_tabs`, `show_stats`, `show_tiles`, `show_accuracy` | true | Bereiche |
| `show_actual`, `show_planes` (false), `show_window`, `show_soc`, `show_now_line` | true | Diagramm-Ebenen |
| `color_forecast`, `color_actual`, `color_window`, `color_soc` | | Farben |
| `refresh_minutes` | 5 | Verlauf neu laden |

Die Batterie-Kachel und *voll um* brauchen die Batterie-Optionen in Helios Oracle (Ladestandssensor + Kapazität).

☕ Gefällt's dir? [Buy me a coffee](https://buymeacoffee.com/muhkuh666)

MIT © muhkuh666
