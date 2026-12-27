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
- 📊 **Prognose-Bandbreite** – pessimistisches / optimistisches Band um die Kurve und als „Spanne“ in den Kennzahlen
- 🏠 **Hausverbrauch** – das gelernte Verbrauchsprofil als gestrichelte Linie, so siehst du, wo der Überschuss liegt
- 🕐 **Energieuhr** – 48-h-Ring (heute rechts, morgen links) oder 24-h-Zifferblatt (die nächsten 24 Stunden ab jetzt) – umschaltbar mit dem Knopf „24 h / 48 h“ oder `clock_hours`: wann die Batterie mit Sonne lädt, entlädt, eingespeist oder Strom aus dem Netz bezogen wird; −15 / Jetzt / +15 oder Ring antippen, um jede Uhrzeit anzusehen – mit Ladestand, Sonne, Verbrauch und dem nächsten Wechsel
- 🗓️ **Tab „Woche“** – Prognose gegen Ist der letzten 7 Tage plus die nächsten 3 Tage mit Bandbreite, Abweichung je Tag und im Schnitt
- 🗺️ **Tab „Himmel“** – die gelernte Himmelskarte jeder Fläche (wo Verschattung Ertrag kostet)
- 🧩 **Kompaktmodus** – eine Zeile mit kWh heute, Zeitfenster, Batterie und Mini-Kurve
- 👆 **Tipp-Aktionen** – Zeitfenster antippen startet ein Skript (mit Rückfrage), Kacheln öffnen die Details
- 🔎 **Keine Entity-Suche** – Helios-Oracle-Gerät wählen, alle Sensoren werden automatisch gefunden
- 🎨 Grafischer Editor mit Farben, Automatisch/Dunkel/Hell, Deutsch & Englisch

<p align="center"><img src="images/preview-clock.png" width="400" alt="Energieuhr 48 h"> <img src="images/preview-clock-24.png" width="400" alt="Energieuhr 24 h"></p>
<p align="center"><img src="images/preview-week.png" width="400" alt="Woche"> <img src="images/preview-sky.png" width="400" alt="Himmelskarte"></p>
<p align="center"><img src="images/preview-light.png" width="400" alt="Hell mit gestapelten Flächen"> <img src="images/preview-tomorrow.png" width="400" alt="Morgen"></p>
<p align="center"><img src="images/preview-compact.png" width="460" alt="Kompaktmodus"></p>

## Voraussetzungen
- [Helios Oracle](https://github.com/muhkuh666/helios-oracle) **ab 0.6.0** für die Energieuhr; mit 0.4.0 / 0.5.0 geht es ohne sie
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
| `price_entity` | – | aktueller Strompreis, wird in der Energieuhr angezeigt |
| `forecast_entity` | – | Überschreibt den Sensor *Leistung jetzt* der Anlage |
| `window_script` | – | Skript, das vom Zeitfenster aus gestartet wird (Variablen `window_start`, `window_end`, `surplus_kwh`, `pv_kwh`) |
| `title` | PV-Prognose | |
| `layout` | `full` | `full`, `compact` |
| `default_day` | `today` | `today`, `tomorrow`, `day_after`, `clock`, `week`, `sky` |
| `clock_hours` | 48 | Energieuhr: `48` (heute + morgen) oder `24` (die nächsten 24 Stunden) |
| `language` | `auto` | `auto`, `de`, `en` |
| `theme` | `auto` | Farbschema: `auto` (HA-Theme), `light` (hell), `dark` (dunkel), `gold`, `aurora` (Nordlicht), `ember` (Glut), `inferno`, `muspel` (Muspelheim), `frost` (hell), `glacier` (Frost blau), `midnight` – gilt nur für diese Karte |
| `chart_height` | 220 | px |
| `auto_range` | true | nur Sonnenstunden zeigen |
| `show_header`, `show_day_tabs`, `show_stats`, `show_tiles`, `show_accuracy`, `show_clock_tab`, `show_week_tab`, `show_sky_tab` | true | Bereiche |
| `show_actual`, `show_band`, `show_load`, `show_planes` (false), `show_window`, `show_soc`, `show_now_line` | true | Diagramm-Ebenen |
| `color_forecast`, `color_actual`, `color_window`, `color_soc`, `color_load` | | Farben |
| `refresh_minutes` | 5 | Verlauf neu laden |

### Gerät im besten Zeitfenster starten
Zeitfenster im Diagramm oder die Kachel antippen → bestätigen → dein Skript läuft mit dem Zeitfenster als Variablen. Beispiel, das auf den Beginn wartet:

```yaml
script:
  spuelmaschine_im_zeitfenster:
    fields: { window_start: {}, window_end: {} }
    sequence:
      - wait_template: "{{ now() >= as_datetime(window_start) }}"
        timeout: "12:00:00"
      - action: switch.turn_on
        target: { entity_id: switch.spuelmaschine }
```

Der Tab „Woche“ nutzt die Langzeitstatistik deines PV-Leistungssensors (braucht `state_class: measurement`) und den Verlauf von *Energie heute*.

Die Batterie-Kachel und *voll um* brauchen die Batterie-Optionen in Helios Oracle (Ladestandssensor + Kapazität).

☕ Gefällt's dir? [Buy me a coffee](https://buymeacoffee.com/muhkuh666)

MIT © muhkuh666
