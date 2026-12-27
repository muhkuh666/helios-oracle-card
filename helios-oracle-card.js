/**
 * Helios Oracle Card – Home Assistant Lovelace Custom Card
 * PV-Prognose von Helios Oracle gegen die Ist-Leistung, je Fläche,
 * mit bestem Zeitfenster, Batterie-Ladeverlauf und Prognosegüte.
 * https://github.com/muhkuh666/helios-oracle-card
 */
const CARD_VERSION = "0.5.0";

/* Farbschemata der Kartenfamilie: auto = HA-Theme, sonst fest nur für diese Karte */
const HO_FAMILY = {
  gold: ["radial-gradient(120% 70% at 50% 0%,#3a2410 0%,#1d140c 45%,#120d09 100%)", "#1d140c", "#fff4dc", "rgba(255,236,200,.62)", "rgba(255,200,120,.14)", "#2a1d12", "rgba(255,185,56,.18)", true, "--primary-color:#ffb938;--accent-color:#ff7a2f;"],
  aurora: ["radial-gradient(120% 70% at 50% 0%,#0d3433 0%,#0a1a22 50%,#070d14 100%)", "#0a1a22", "#e6fff8", "rgba(200,255,240,.6)", "rgba(120,255,220,.13)", "#10262b", "rgba(62,230,176,.2)", true, "--primary-color:#3ee6b0;--accent-color:#3a8dff;"],
  ember: ["radial-gradient(120% 70% at 50% 0%,#40120b 0%,#1e0b08 48%,#100706 100%)", "#1e0b08", "#ffece4", "rgba(255,220,205,.6)", "rgba(255,120,90,.14)", "#2c120d", "rgba(255,90,54,.2)", true, "--primary-color:#ff5a36;--accent-color:#c2183a;"],
  inferno: ["radial-gradient(120% 70% at 50% 0%,#3d0a18 0%,#1a040b 48%,#100206 100%)", "#1a040b", "#ffe8ee", "rgba(255,210,222,.6)", "rgba(255,90,120,.14)", "#2a0812", "rgba(255,45,85,.2)", true, "--primary-color:#ff2d55;--accent-color:#ff9f0a;"],
  muspel: ["radial-gradient(120% 70% at 50% 0%,#33220a 0%,#170f05 48%,#0b0702 100%)", "#170f05", "#fff4dc", "rgba(255,236,200,.6)", "rgba(255,180,60,.14)", "#261a0b", "rgba(255,122,0,.2)", true, "--primary-color:#ff7a00;--accent-color:#ffd60a;"],
  frost: ["linear-gradient(180deg,#ffffff 0%,#eef5fb 55%,#e3edf6 100%)", "#f4f8fc", "#1b2a38", "rgba(27,42,56,.62)", "rgba(30,80,140,.12)", "#e6eef6", "rgba(47,155,255,.2)", false, "--primary-color:#2f9bff;--accent-color:#6a5cff;"],
  glacier: ["radial-gradient(120% 70% at 50% 0%,#0c2d47 0%,#06192a 48%,#020a12 100%)", "#06192a", "#e6f6ff", "rgba(200,235,255,.6)", "rgba(80,190,255,.14)", "#0c2438", "rgba(79,195,247,.2)", true, "--primary-color:#4fc3f7;--accent-color:#b3e5fc;"],
  midnight: ["#15171c", "#15171c", "#e8eaf0", "rgba(232,234,240,.55)", "rgba(255,255,255,.08)", "#1f2229", "rgba(255,255,255,.06)", true, "--primary-color:#f5c542;--accent-color:#e0a92a;"],
  dark: ["#1c2026", "#1c2026", "#e6e8eb", "#9aa3ad", "rgba(255,255,255,.12)", "#262b33", "rgba(255,255,255,.06)", true, ""],
  light: ["#ffffff", "#ffffff", "#1d2229", "#6b7480", "rgba(0,0,0,.1)", "#eef0f3", "rgba(0,0,0,.08)", false, ""],
};
const HO_THEME_OPTS = [
  ["auto", "Automatisch (HA-Theme)", "Automatic (HA theme)"],
  ["light", "Hell", "Light"],
  ["dark", "Dunkel", "Dark"],
  ["gold", "Gold", "Gold"],
  ["aurora", "Nordlicht", "Aurora"],
  ["ember", "Glut", "Ember"],
  ["inferno", "Inferno", "Inferno"],
  ["muspel", "Muspelheim", "Muspelheim"],
  ["frost", "Frost (hell)", "Frost (light)"],
  ["glacier", "Frost (blau)", "Frost (blue)"],
  ["midnight", "Midnight (schlicht)", "Midnight (minimal)"]
];
function hoThemeOpts(de) {
  return HO_THEME_OPTS.map(([value, d, e]) => ({ value, label: de ? d : e }));
}
function hoThemeCss(t) {
  const p = HO_FAMILY[t];
  if (!p) return "";
  const [bg, card, fg, mut, line, sec, border, dark, acc] = p;
  return `:host{--primary-text-color:${fg};--secondary-text-color:${mut};--card-background-color:${card};--ha-card-background:${card};--divider-color:${line};--secondary-background-color:${sec};${acc}color-scheme:${dark ? "dark" : "light"}}
      ha-card{background:${bg} !important;color:${fg};border:1px solid ${border}}`;
}

const DOMAIN = "helios_oracle";

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;

const DEFAULTS = {
  // Quelle
  device: "",
  forecast_entity: "",
  actual_entity: "",
  soc_entity: "",
  price_entity: "",
  window_script: "",
  // Kopf & Darstellung
  title: "",
  layout: "full", // full | compact
  default_day: "today", // today | tomorrow | day_after
  language: "auto", // auto | de | en
  theme: "auto", // auto | dark | light
  show_header: true,
  show_day_tabs: true,
  show_stats: true,
  show_tiles: true,
  show_accuracy: true,
  show_week_tab: true,
  show_sky_tab: true,
  show_clock_tab: true,
  clock_hours: 48, // 48 = heute + morgen, 24 = die nächsten 24 Stunden
  // Diagramm
  chart_height: 220,
  auto_range: true,
  show_actual: true,
  show_band: true,
  show_load: true,
  show_planes: false,
  show_window: true,
  show_soc: true,
  show_now_line: true,
  // Farben
  color_forecast: "#F5A524",
  color_actual: "#4FC3F7",
  color_window: "#2FD38A",
  color_soc: "#B388FF",
  color_load: "#9AA4B2",
  // Erweitert
  refresh_minutes: 5,
};
const COLOR_KEYS = ["color_forecast", "color_actual", "color_window", "color_soc", "color_load"];
const PLANE_COLORS = ["#F5A524", "#FF7A59", "#2EC4B6", "#E9D758", "#5C9EFF", "#C77DFF"];
const DAYS = ["today", "tomorrow", "day_after"];
const VIEWS = [...DAYS, "clock", "week", "sky"];
const MODE_COLORS = { charge: "#2FD38A", export: "#F5C542", discharge: "#FF8A3D", import: "#FF5A5F", idle: "#8B7CF6" };
const MODE_ORDER = ["charge", "export", "discharge", "import", "idle"];

// Fallback, falls die Registry keinen translation_key liefert: Endungen der Entity-IDs (EN + DE)
const KEY_SUFFIXES = [
  ["energy_today_remaining", ["energy_remaining_today", "energie_heute_verbleibend"]],
  ["energy_day_after_tomorrow", ["energy_day_after_tomorrow", "energie_ubermorgen", "energie_uebermorgen"]],
  ["energy_current_hour", ["energy_this_hour", "energie_diese_stunde"]],
  ["energy_next_hour", ["energy_next_60_minutes", "energie_nachste_60_minuten"]],
  ["energy_tomorrow", ["energy_tomorrow", "energie_morgen"]],
  ["energy_today", ["energy_today", "energie_heute"]],
  ["power_next_hour", ["power_in_one_hour", "leistung_in_einer_stunde"]],
  ["power_now", ["power_now", "leistung_jetzt"]],
  ["peak_power_today", ["peak_power_today", "spitzenleistung_heute"]],
  ["peak_power_tomorrow", ["peak_power_tomorrow", "spitzenleistung_morgen"]],
  ["peak_time_today", ["peak_time_today", "spitzenzeit_heute"]],
  ["peak_time_tomorrow", ["peak_time_tomorrow", "spitzenzeit_morgen"]],
  ["best_window_today", ["best_time_window_today", "bestes_zeitfenster_heute"]],
  ["best_window_tomorrow", ["best_time_window_tomorrow", "bestes_zeitfenster_morgen"]],
  ["surplus_today_remaining", ["surplus_remaining_today", "uberschuss_heute_verbleibend", "ueberschuss_heute_verbleibend"]],
  ["battery_full_time", ["battery_full_at", "batterie_voll_um"]],
  ["forecast_error_yesterday", ["forecast_error_yesterday", "prognoseabweichung_gestern"]],
  ["learned_factor", ["learned_correction_now", "gelernte_korrektur_jetzt"]],
  ["energy_today_low", ["energy_today_pessimistic", "energie_heute_pessimistisch"]],
  ["energy_today_high", ["energy_today_optimistic", "energie_heute_optimistisch"]],
  ["energy_tomorrow_low", ["energy_tomorrow_pessimistic", "energie_morgen_pessimistisch"]],
  ["energy_tomorrow_high", ["energy_tomorrow_optimistic", "energie_morgen_optimistisch"]],
  ["sky_map", ["sky_map", "himmelskarte"]],
];

const T = {
  de: {
    title: "PV-Prognose",
    days: { today: "Heute", tomorrow: "Morgen", day_after: "Übermorgen", clock: "Uhr", week: "Woche", sky: "Himmel" },
    modes: { charge: "Solarladen", export: "Einspeisen", discharge: "Entladen", import: "Netzbezug", idle: "Ausgeglichen" },
    clock_title: "Energieuhr",
    clock_then: "Danach",
    clock_now: "Jetzt",
    clock_past: "Vergangen",
    clock_tomorrow: "Morgen",
    clock_today: "Heute",
    clock_none: "Für die Energieuhr wird Helios Oracle ab Version 0.6.0 gebraucht.",
    clock_sun: "Sonne",
    clock_load: "Verbrauch",
    clock_charge: "Laden",
    clock_discharge: "Entladen",
    clock_grid_in: "Bezug",
    clock_grid_out: "Einspeisung",
    clock_price: "Strompreis",
    clock_hint: "Ring antippen, um zu einer Uhrzeit zu springen",
    clock_next24: "Die nächsten 24 Stunden",
    clock_span: "Zwischen 24 und 48 Stunden umschalten",
    band: "Bandbreite",
    range: "Spanne",
    load: "Verbrauch",
    sky_none: "Noch keine Himmelskarten – trag in den Flächen von Helios Oracle einen Ist-Leistungssensor ein.",
    sky_hint: "Rot = weniger als erwartet (Verschattung), blau = mehr. Je kräftiger, desto sicherer.",
    week_title: "Prognose und Ist",
    week_err: "Ø Abweichung",
    week_none: "Für den Ist-Wert bitte im Editor die PV-Leistung eintragen.",
    loading: "Lade …",
    start_q: "Gerät im besten Zeitfenster starten?",
    start: "Starten",
    cancel: "Abbrechen",
    started: "Gestartet",
    failed: "Fehlgeschlagen",
    forecast: "Prognose",
    actual: "Ist",
    so_far: "bisher",
    remaining: "noch",
    peak: "Spitze",
    window: "Bestes Zeitfenster",
    window_none: "kein Sonnenfenster",
    surplus: "Überschuss",
    surplus_left: "Überschuss heute",
    battery: "Batterie",
    full_at: "voll um",
    full_short: "voll",
    full_already: "ist voll",
    full_not: "wird nicht voll",
    full_tomorrow: "morgen",
    soc_now: "jetzt",
    accuracy: "Abweichung gestern",
    no_data: "Keine Helios-Oracle-Daten gefunden – bitte im Editor das Helios-Oracle-Gerät wählen.",
    kwh: "kWh",
    kw: "kW",
    soc: "Ladestand",
    planes: "Flächen",
  },
  en: {
    title: "PV forecast",
    days: { today: "Today", tomorrow: "Tomorrow", day_after: "Day after", clock: "Clock", week: "Week", sky: "Sky" },
    modes: { charge: "Solar charging", export: "Feed-in", discharge: "Discharging", import: "Grid import", idle: "Balanced" },
    clock_title: "Energy clock",
    clock_then: "Then",
    clock_now: "Now",
    clock_past: "Past",
    clock_tomorrow: "Tomorrow",
    clock_today: "Today",
    clock_none: "The energy clock needs Helios Oracle 0.6.0 or newer.",
    clock_sun: "Solar",
    clock_load: "Load",
    clock_charge: "Charging",
    clock_discharge: "Discharging",
    clock_grid_in: "Import",
    clock_grid_out: "Export",
    clock_price: "Price",
    clock_hint: "Tap the ring to jump to a time",
    clock_next24: "The next 24 hours",
    clock_span: "Switch between 24 and 48 hours",
    band: "Range",
    range: "Range",
    load: "Consumption",
    sky_none: "No sky maps yet – add an actual power sensor to the planes in Helios Oracle.",
    sky_hint: "Red = less than expected (shading), blue = more. The stronger, the more certain.",
    week_title: "Forecast and actual",
    week_err: "Avg. error",
    week_none: "To show actual values, pick the PV power in the editor.",
    loading: "Loading …",
    start_q: "Start the appliance in the best time window?",
    start: "Start",
    cancel: "Cancel",
    started: "Started",
    failed: "Failed",
    forecast: "Forecast",
    actual: "Actual",
    so_far: "so far",
    remaining: "left",
    peak: "Peak",
    window: "Best time window",
    window_none: "no sunny window",
    surplus: "surplus",
    surplus_left: "Surplus today",
    battery: "Battery",
    full_at: "full at",
    full_short: "full",
    full_already: "is full",
    full_not: "won't be full",
    full_tomorrow: "tomorrow",
    soc_now: "now",
    accuracy: "Error yesterday",
    no_data: "No Helios Oracle data found – please pick the Helios Oracle device in the editor.",
    kwh: "kWh",
    kw: "kW",
    soc: "State of charge",
    planes: "Planes",
  },
};

const LOGO = `<svg viewBox="3.5 0.5 121 124" aria-hidden="true"><circle cx="64" cy="64" r="34" fill="none" stroke="#F5A524" stroke-width="12"/><g stroke="#F5A524" stroke-width="6" stroke-linecap="round"><line x1="111" y1="64" x2="120" y2="64"/><line x1="97.2" y1="97.2" x2="103.6" y2="103.6"/><line x1="64" y1="111" x2="64" y2="120"/><line x1="30.8" y1="97.2" x2="24.4" y2="103.6"/><line x1="17" y1="64" x2="8" y2="64"/><line x1="30.8" y1="30.8" x2="24.4" y2="24.4"/><line x1="97.2" y1="30.8" x2="103.6" y2="24.4"/></g><line x1="64" y1="17" x2="64" y2="2" stroke="#FF7A1A" stroke-width="7" stroke-linecap="round"/><path d="M46 76 L57 64 L66 70 L80 54 M70 52 H82 V64" fill="none" stroke="#FF7A1A" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function rgbToHex([r, g, b]) {
  return "#" + [r, g, b].map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, "0")).join("");
}
function hexToRgb(hex) {
  if (Array.isArray(hex)) return hex;
  const h = String(hex || "").replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  if (!/^[0-9a-f]{6}$/i.test(full)) return undefined;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const num = (v) => {
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};
const startOfDay = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

/** Smooth path through points (monotone-ish Catmull-Rom → cubic Bézier). */
function smoothPath(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)},${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i - 1] || pts[i];
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[i + 1];
    const [x3, y3] = pts[i + 2] || pts[i + 1];
    const c1x = x1 + (x2 - x0) / 6;
    const c1y = y1 + (y2 - y0) / 6;
    const c2x = x2 - (x3 - x1) / 6;
    const c2y = y2 - (y3 - y1) / 6;
    const lo = Math.min(y1, y2);
    const hi = Math.max(y1, y2);
    d += ` C${c1x.toFixed(1)},${Math.min(Math.max(c1y, lo), hi).toFixed(1)} ${c2x.toFixed(1)},${Math.min(Math.max(c2y, lo), hi).toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}`;
  }
  return d;
}

/** Tick step so that 4 steps cover v with round labels (0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5 …). */
function niceStep(v) {
  if (!(v > 0)) return 0.25;
  const raw = v / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const f = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((m) => m * mag >= raw - 1e-9);
  return f * mag;
}

class HeliosOracleCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement("helios-oracle-card-editor");
  }

  static getStubConfig(hass) {
    const ents = Object.values(hass?.entities || {}).filter((e) => e.platform === DOMAIN);
    for (const e of ents) {
      const dev = hass.devices?.[e.device_id];
      if (dev && !dev.via_device_id) return { device: dev.id };
    }
    return {};
  }

  setConfig(config) {
    if (!config) throw new Error("Invalid configuration");
    this._config = { ...DEFAULTS, ...config };
    for (const k of COLOR_KEYS) if (Array.isArray(this._config[k])) this._config[k] = rgbToHex(this._config[k]);
    if (!this._dayTouched || !VIEWS.includes(this._day)) this._day = VIEWS.includes(this._config.default_day) ? this._config.default_day : "today";
    this._week = null;
    this._sig = "";
    this._history = {};
    this._historyAt = 0;
    if (this._hass) this._update(true);
  }

  set hass(hass) {
    this._hass = hass;
    this._update(false);
  }

  getCardSize() {
    const c = this._config || DEFAULTS;
    return Math.ceil(c.chart_height / 50) + (c.show_header ? 1 : 0) + (c.show_stats ? 1 : 0) + (c.show_tiles ? 2 : 0) + (c.show_accuracy ? 1 : 0);
  }

  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: "auto" };
  }

  connectedCallback() {
    this._timer = setInterval(() => this._update(true), 60 * 1000);
    if (window.ResizeObserver && !this._ro) {
      this._ro = new ResizeObserver(() => {
        const w = Math.round(this.clientWidth);
        if (w > 0 && Math.abs(w - (this._width || 0)) > 2) {
          this._width = w;
          this._render();
        }
      });
    }
    this._ro?.observe(this);
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._ro?.disconnect();
  }

  // ------------------------------------------------------------------ helpers

  _l() {
    const l = this._config?.language;
    if (l === "de" || l === "en") return T[l];
    const h = (this._hass?.locale?.language || this._hass?.language || "de").toLowerCase();
    return h.startsWith("de") ? T.de : T.en;
  }

  _locale() {
    const l = this._config?.language;
    if (l === "de") return "de-DE";
    if (l === "en") return "en-GB";
    return this._hass?.locale?.language || this._hass?.language || "de-DE";
  }

  _fmt(v, digits = 1) {
    if (v === null || v === undefined || !Number.isFinite(v)) return "–";
    return new Intl.NumberFormat(this._locale(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
  }

  _time(d) {
    if (!d) return "–";
    return new Intl.DateTimeFormat(this._locale(), { hour: "2-digit", minute: "2-digit" }).format(d);
  }

  _state(id) {
    return id ? this._hass?.states?.[id] : undefined;
  }

  _discover() {
    const h = this._hass;
    const all = Object.values(h?.entities || {}).filter((e) => e.platform === DOMAIN);
    let site = this._config.device || "";
    const devOf = (id) => h?.devices?.[id];
    if (site && devOf(site)?.via_device_id) site = devOf(site).via_device_id; // plane picked → its site
    if (!site) {
      const first = all.find((e) => devOf(e.device_id) && !devOf(e.device_id).via_device_id);
      site = first ? first.device_id : "";
    }
    const keyOf = (e) => {
      if (e.translation_key) return e.translation_key;
      const id = e.entity_id.split(".")[1] || "";
      for (const [key, suffixes] of KEY_SUFFIXES) if (suffixes.some((s) => id.endsWith(s))) return key;
      return null;
    };
    const siteMap = {};
    const planes = {};
    for (const e of all) {
      const dev = devOf(e.device_id);
      if (!dev) continue;
      const key = keyOf(e);
      if (!key) continue;
      if (dev.id === site) siteMap[key] = e.entity_id;
      else if (dev.via_device_id === site) {
        planes[dev.id] = planes[dev.id] || { name: dev.name_by_user || dev.name || "", map: {} };
        planes[dev.id].map[key] = e.entity_id;
      }
    }
    if (this._config.forecast_entity) siteMap.power_now = this._config.forecast_entity;
    if (!siteMap.power_now) {
      // last resort: any helios_oracle sensor with a forecast attribute and no plane device
      const id = Object.keys(h?.states || {}).find((k) => k.startsWith("sensor.") && Array.isArray(h.states[k].attributes?.forecast) && !all.some((e) => e.entity_id === k && devOf(e.device_id)?.via_device_id));
      if (id) siteMap.power_now = id;
    }
    const sortedPlanes = Object.values(planes).sort((a, b) => a.name.localeCompare(b.name));
    return { site, siteMap, planes: sortedPlanes };
  }

  _series(entityId) {
    const f = this._state(entityId)?.attributes?.forecast;
    if (!Array.isArray(f)) return [];
    return f
      .map((p) => ({ t: new Date(p.t).getTime(), w: Number(p.w) || 0, lo: p.lo === undefined ? null : Number(p.lo), hi: p.hi === undefined ? null : Number(p.hi) }))
      .filter((p) => Number.isFinite(p.t))
      .sort((a, b) => a.t - b.t);
  }

  async _loadHistory(force) {
    const now = Date.now();
    if (!force && now - this._historyAt < this._config.refresh_minutes * 60 * 1000) return;
    if (this._loading) return;
    const ids = [];
    if (this._config.show_actual && this._config.actual_entity) ids.push(this._config.actual_entity);
    const soc = this._socEntity();
    if (this._config.show_soc && soc) ids.push(soc);
    if (!ids.length || !this._hass?.callWS) return;
    this._loading = true;
    try {
      const start = startOfDay(new Date());
      const res = await this._hass.callWS({
        type: "history/history_during_period",
        start_time: start.toISOString(),
        entity_ids: ids,
        minimal_response: true,
        no_attributes: true,
        significant_changes_only: false,
      });
      const hist = {};
      for (const id of ids) {
        hist[id] = (res?.[id] || [])
          .map((p) => ({
            t: typeof p.lu === "number" ? p.lu * 1000 : new Date(p.last_updated ?? p.last_changed ?? 0).getTime(),
            v: num(p.s ?? p.state),
          }))
          .filter((p) => p.v !== null && Number.isFinite(p.t) && p.t > 0);
      }
      this._history = hist;
      this._historyAt = now;
      this._sig = "";
      this._render();
    } catch (err) {
      console.warn("helios-oracle-card: history", err);
    } finally {
      this._loading = false;
    }
  }

  _socEntity() {
    return this._config.soc_entity || "";
  }

  _actualPoints(dayStart, dayEnd) {
    const id = this._config.actual_entity;
    const raw = this._history?.[id];
    if (!raw || !raw.length) return [];
    const unit = (this._state(id)?.attributes?.unit_of_measurement || "W").toLowerCase();
    const factor = unit === "kw" ? 1000 : unit === "mw" ? 1e6 : 1;
    // 5-min Mittelwerte (zeitgewichtet), damit die Linie ruhig bleibt
    const bucket = 5 * 60 * 1000;
    const end = Math.min(dayEnd, Date.now());
    const out = [];
    let i = 0;
    let cur = raw[0].v * factor;
    for (let b = dayStart; b < end; b += bucket) {
      const bEnd = Math.min(b + bucket, end);
      let acc = 0;
      let t = b;
      while (i < raw.length && raw[i].t <= b) cur = raw[i++].v * factor;
      let j = i;
      while (j < raw.length && raw[j].t < bEnd) {
        acc += Math.max(cur, 0) * (raw[j].t - t);
        t = raw[j].t;
        cur = raw[j].v * factor;
        j++;
      }
      acc += Math.max(cur, 0) * (bEnd - t);
      if (raw[0].t <= bEnd) out.push({ t: b + (bEnd - b) / 2, w: acc / (bEnd - b), from: b, to: bEnd });
    }
    return out;
  }

  _socPoints(dayStart, dayEnd) {
    const out = [];
    const id = this._socEntity();
    for (const p of this._history?.[id] || []) if (p.t >= dayStart && p.t <= Math.min(dayEnd, Date.now())) out.push({ t: p.t, v: p.v });
    const now = num(this._state(id)?.state);
    if (now !== null && Date.now() >= dayStart && Date.now() <= dayEnd) out.push({ t: Date.now(), v: now });
    return out;
  }

  // ------------------------------------------------------------------ update

  _update(force) {
    if (!this._hass || !this._config) return;
    const d = this._discover();
    const ids = [...Object.values(d.siteMap), ...d.planes.flatMap((p) => Object.values(p.map)), this._config.actual_entity, this._socEntity()].filter(Boolean);
    const sig = ids.map((id) => `${id}:${this._state(id)?.last_updated || ""}`).join("|") + `|${this._day}|${Math.floor(Date.now() / 60000)}`;
    if (!force && sig === this._sig) return;
    this._sig = sig;
    this._disc = d;
    this._render();
    this._loadHistory(force);
  }

  _setDay(day) {
    this._day = day;
    this._dayTouched = true;
    this._sig = "";
    this._render();
  }

  // ------------------------------------------------------------------ render

  _themeVars() {
    const c = this._config;
    return "--ho-bg:var(--ha-card-background,var(--card-background-color,#1c1f26));--ho-fg:var(--primary-text-color,#e8eaed);--ho-muted:var(--secondary-text-color,#9aa4b2);--ho-grid:var(--divider-color,rgba(127,127,127,.18));--ho-tile:rgba(127,127,127,.08);";
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this.shadowRoot) this.attachShadow({ mode: "open" });
    const c = this._config;
    const L = this._l();
    const d = this._disc || this._discover();
    const total = this._series(d.siteMap.power_now);
    const dayIdx = Math.max(DAYS.indexOf(this._day), 0);
    const dayStart = addDays(startOfDay(new Date()), dayIdx).getTime();
    const dayEnd = addDays(startOfDay(new Date()), dayIdx + 1).getTime();
    const title = c.title || L.title;

    if (!total.length) {
      this.shadowRoot.innerHTML = `${this._style()}<ha-card><div class="wrap" style="${this._themeVars()}"><div class="empty">${esc(L.no_data)}</div></div></ha-card>`;
      return;
    }
    if (c.layout === "compact") {
      this._renderCompact(d, total);
      return;
    }
    if (this._day === "week" || this._day === "sky" || this._day === "clock") {
      const body = this._day === "week" ? this._weekView(d, total) : this._day === "sky" ? this._skyView(d) : this._clockView(d);
      this.shadowRoot.innerHTML = `${this._style()}<ha-card><div class="wrap" style="${this._themeVars()}">${c.show_header ? this._header(title, d) : ""}${body}<div class="tip" hidden></div></div></ha-card>`;
      this._bindCommon();
      if (this._day === "week") this._loadWeek(d);
      return;
    }

    const step = total.length > 1 ? total[1].t - total[0].t : 15 * 60 * 1000;
    const dayPts = total.filter((p) => p.t >= dayStart && p.t < dayEnd);
    const sumWh = (pts, from = dayStart, to = dayEnd) =>
      pts.reduce((acc, p) => {
        const ov = Math.max(0, Math.min(p.t + step, to) - Math.max(p.t, from));
        return acc + (p.w * ov) / HOUR_MS;
      }, 0);

    // energy figures (prefer the integration's sensors, fall back to the curve)
    const sv = (key) => num(this._state(d.siteMap[key])?.state);
    const dayEnergy = [sv("energy_today"), sv("energy_tomorrow"), sv("energy_day_after_tomorrow")][dayIdx] ?? sumWh(dayPts) / 1000;
    const isToday = dayIdx === 0;
    const actual = c.show_actual && c.actual_entity ? this._actualPoints(dayStart, dayEnd) : [];
    const actualKwh = actual.reduce((a, p) => a + (p.w * (p.to - p.from)) / HOUR_MS, 0) / 1000;
    const remaining = isToday ? sv("energy_today_remaining") ?? sumWh(dayPts, Date.now(), dayEnd) / 1000 : null;

    // chart range
    let from = dayStart;
    let to = dayEnd;
    if (c.auto_range) {
      const sunny = dayPts.filter((p) => p.w > 1);
      const act = actual.filter((p) => p.w > 5);
      const first = Math.min(sunny[0]?.t ?? Infinity, act[0]?.t ?? Infinity);
      const last = Math.max((sunny.at(-1)?.t ?? -Infinity) + step, act.at(-1)?.t ?? -Infinity);
      if (Number.isFinite(first) && Number.isFinite(last)) {
        from = Math.max(dayStart, Math.floor((first - HOUR_MS) / HOUR_MS) * HOUR_MS);
        to = Math.min(dayEnd, Math.ceil((last + HOUR_MS) / HOUR_MS) * HOUR_MS);
        if (to - from < 6 * HOUR_MS) {
          const mid = (from + to) / 2;
          from = Math.max(dayStart, mid - 3 * HOUR_MS);
          to = Math.min(dayEnd, mid + 3 * HOUR_MS);
        }
      }
    }

    const parts = [];
    parts.push(this._style());
    parts.push(`<ha-card><div class="wrap" style="${this._themeVars()}">`);

    if (c.show_header) parts.push(this._header(title, d));

    if (c.show_stats) {
      const energyKey = ["energy_today", "energy_tomorrow", "energy_day_after_tomorrow"][dayIdx];
      const lo = dayPts.some((p) => p.lo !== null) ? sumWh(dayPts.map((p) => ({ t: p.t, w: p.lo ?? p.w }))) / 1000 : null;
      const hi = lo !== null ? sumWh(dayPts.map((p) => ({ t: p.t, w: p.hi ?? p.w }))) / 1000 : null;
      const range = c.show_band && lo !== null ? `<span class="range">${esc(L.range)} ${this._fmt(lo)}–${this._fmt(hi)} ${L.kwh}</span>` : "";
      parts.push(`<div class="stats"><button class="big link" data-entity="${esc(d.siteMap[energyKey] || "")}"><span class="val">${this._fmt(dayEnergy)}</span><span class="unit">${L.kwh}</span><span class="lbl">${esc(L.forecast)} · ${esc(L.days[this._day])}${range ? " · " + range : ""}</span></button>`);
      if (isToday) {
        const bits = [];
        if (actual.length) bits.push(`<span><b style="color:${c.color_actual}">${this._fmt(actualKwh)}</b> ${L.kwh} ${esc(L.so_far)}</span>`);
        if (remaining !== null) bits.push(`<span><b>${this._fmt(remaining)}</b> ${L.kwh} ${esc(L.remaining)}</span>`);
        const pk = this._state(d.siteMap.peak_power_today);
        const pt = this._state(d.siteMap.peak_time_today);
        if (pk && num(pk.state) !== null) bits.push(`<span>${esc(L.peak)} <b>${this._fmt(num(pk.state) / 1000)}</b> ${L.kw}${pt && !["unknown", "unavailable"].includes(pt.state) ? ` · ${this._time(new Date(pt.state))}` : ""}</span>`);
        if (bits.length) parts.push(`<div class="sub">${bits.join("")}</div>`);
      } else {
        const peakKey = dayIdx === 1 ? "peak_time_tomorrow" : null;
        const peakT = peakKey ? this._state(d.siteMap[peakKey])?.state : null;
        const peak = dayPts.reduce((m, p) => (p.w > m.w ? p : m), { w: 0, t: null });
        const pt = peakT && !["unknown", "unavailable"].includes(peakT) ? new Date(peakT) : peak.t ? new Date(peak.t + step / 2) : null;
        parts.push(`<div class="sub"><span>${esc(L.peak)} <b>${this._fmt(peak.w / 1000, 1)}</b> ${L.kw} · ${this._time(pt)}</span></div>`);
      }
      parts.push(`</div>`);
    }

    parts.push(this._chart({ total, step, from, to, dayStart, dayEnd, actual, d, dayIdx }));

    if (c.show_tiles) parts.push(this._tiles(d, dayIdx, dayStart, dayEnd));
    if (c.show_accuracy) parts.push(this._accuracy(d));
    parts.push(`<div class="tip" hidden></div></div></ha-card>`);

    this.shadowRoot.innerHTML = parts.join("");
    this._bindCommon();
    this._bindTooltip({ total, step, from, to, actual, load: this._loadAt });
  }

  _chart({ total, step, from, to, actual, d, dayIdx, dayStart }) {
    const c = this._config;
    const L = this._l();
    const W = Math.max(260, (this._width || this.clientWidth || 480) - 24);
    const H = Math.max(120, Number(c.chart_height) || 220);
    const showSoc = c.show_soc && (this._socEntity() || d.siteMap.battery_full_time);
    const padL = 44;
    const padR = showSoc ? 40 : 14;
    const padT = 26;
    const padB = 24;
    const iw = W - padL - padR;
    const ih = H - padT - padB;
    const inRange = (p) => p.t + step > from && p.t < to;
    const pts = total.filter(inRange);
    const planeSeries = c.show_planes ? d.planes.map((p) => ({ name: p.name, pts: this._series(p.map.power_now).filter(inRange) })).filter((p) => p.pts.length) : [];
    const stackMax = planeSeries.length ? Math.max(...pts.map((p, i) => planeSeries.reduce((a, s) => a + (s.pts[i]?.w || 0), 0))) : 0;
    const bandPts = c.show_band ? pts.filter((p) => p.lo !== null && p.hi !== null) : [];
    const profile = c.show_load ? this._state(d.siteMap.surplus_today_remaining)?.attributes?.load_profile : null;
    const slot = 15 * 60 * 1000;
    const loadPts = Array.isArray(profile) && profile.length === 96
      ? profile.map((w, i) => ({ t: dayStart + (i + 0.5) * slot, w: Number(w) || 0 })).filter((q) => q.t >= from && q.t <= to)
      : [];
    this._loadAt = loadPts.length ? (t) => loadPts.reduce((b, q) => (Math.abs(q.t - t) < Math.abs(b.t - t) ? q : b), loadPts[0]).w : null;
    const maxW = Math.max(...pts.map((p) => p.w), ...bandPts.map((p) => p.hi), ...actual.map((p) => p.w), ...loadPts.map((q) => q.w), stackMax, 0);
    const yStep = niceStep((maxW * 1.05) / 1000);
    const yMax = yStep * 4;
    const decimals = (v) => (Math.abs(v - Math.round(v)) < 1e-9 ? 0 : Math.abs(v * 10 - Math.round(v * 10)) < 1e-9 ? 1 : 2);
    const yDigits = Math.max(decimals(yStep), decimals(yStep * 2), decimals(yStep * 3));
    const x = (t) => padL + ((t - from) / (to - from)) * iw;
    const y = (w) => padT + ih - Math.min(w / 1000 / yMax, 1.02) * ih;
    const ySoc = (v) => padT + ih - (Math.min(Math.max(v, 0), 100) / 100) * ih;
    const out = [];
    out.push(`<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L.forecast)}" style="height:${H}px">`);

    // grid + y labels
    for (let i = 0; i <= 4; i++) {
      const v = (yMax * i) / 4;
      const yy = y(v * 1000);
      out.push(`<line x1="${padL}" x2="${W - padR}" y1="${yy.toFixed(1)}" y2="${yy.toFixed(1)}" class="grid"/>`);
      out.push(`<text x="${padL - 8}" y="${(yy + 4).toFixed(1)}" class="ax" text-anchor="end">${this._fmt(v, i === 0 ? 0 : yDigits)}</text>`);
      if (showSoc) out.push(`<text x="${W - padR + 8}" y="${(yy + 4).toFixed(1)}" class="ax soc">${i * 25}%</text>`);
    }
    out.push(`<text x="${padL - 8}" y="${padT - 14}" class="ax" text-anchor="end">${L.kw}</text>`);
    // x labels every 2 h (or 3 h on long ranges)
    const span = (to - from) / HOUR_MS;
    const every = span > 14 || W < 380 ? 3 : span > 8 ? 2 : 1;
    for (let t = Math.ceil(from / HOUR_MS) * HOUR_MS; t <= to; t += HOUR_MS) {
      const h = new Date(t).getHours();
      if (h % every) continue;
      out.push(`<text x="${x(t).toFixed(1)}" y="${H - 6}" class="ax" text-anchor="middle">${String(h).padStart(2, "0")}</text>`);
    }

    // best window
    if (c.show_window && dayIdx < 2) {
      const ws = this._state(d.siteMap[dayIdx === 0 ? "best_window_today" : "best_window_tomorrow"]);
      const s = ws && !["unknown", "unavailable"].includes(ws.state) ? new Date(ws.state).getTime() : NaN;
      const e = ws?.attributes?.end ? new Date(ws.attributes.end).getTime() : NaN;
      if (Number.isFinite(s) && Number.isFinite(e) && e > from && s < to) {
        const x1 = x(Math.max(s, from));
        const x2 = x(Math.min(e, to));
        out.push(`<rect class="wband" data-action="window" x="${x1.toFixed(1)}" y="${padT}" width="${(x2 - x1).toFixed(1)}" height="${ih}" fill="${c.color_window}" fill-opacity=".10"/>`);
        out.push(`<line x1="${x1.toFixed(1)}" x2="${x2.toFixed(1)}" y1="${padT - 2}" y2="${padT - 2}" stroke="${c.color_window}" stroke-width="3" stroke-linecap="round"/>`);
        out.push(`<text x="${((x1 + x2) / 2).toFixed(1)}" y="${padT - 9}" class="lbl" text-anchor="middle" fill="${c.color_window}">${this._time(new Date(s))}–${this._time(new Date(e))}</text>`);
      }
    }

    // forecast: range band, stacked planes or single area
    const mid = (p) => p.t + step / 2;
    if (bandPts.length > 1) {
      const up = bandPts.map((p) => [x(mid(p)), y(p.hi)]);
      const dn = bandPts.map((p) => [x(mid(p)), y(p.lo)]).reverse();
      out.push(`<path d="${smoothPath(up)} L${dn.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L")} Z" fill="${c.color_forecast}" fill-opacity=".14" stroke="none"/>`);
    }
    const edge = (series) => [[x(Math.max(series[0].t, from)), y(0)], ...series.map((p) => [x(mid(p)), y(p.w)]), [x(Math.min(series.at(-1).t + step, to)), y(0)]];
    if (planeSeries.length) {
      let base = pts.map(() => 0);
      planeSeries.forEach((s, k) => {
        const top = pts.map((p, i) => base[i] + (s.pts[i]?.w || 0));
        const upper = pts.map((p, i) => [x(mid(p)), y(top[i])]);
        const lower = pts.map((p, i) => [x(mid(p)), y(base[i])]).reverse();
        const color = PLANE_COLORS[k % PLANE_COLORS.length];
        out.push(`<path d="${smoothPath(upper)} L${lower.map((q) => `${q[0].toFixed(1)},${q[1].toFixed(1)}`).join(" L")} Z" fill="${color}" fill-opacity=".55" stroke="var(--ho-bg)" stroke-width="1"/>`);
        base = top;
      });
      out.push(`<path d="${smoothPath(pts.map((p) => [x(mid(p)), y(p.w)]))}" fill="none" stroke="${c.color_forecast}" stroke-width="2.5" stroke-dasharray="7 5"/>`);
    } else if (pts.length) {
      const e = edge(pts);
      out.push(`<path d="${smoothPath(e.slice(1, -1))} L${e.at(-1)[0].toFixed(1)},${e.at(-1)[1].toFixed(1)} L${e[0][0].toFixed(1)},${e[0][1].toFixed(1)} Z" fill="${c.color_forecast}" fill-opacity=".22"/>`);
      out.push(`<path d="${smoothPath(e.slice(1, -1))}" fill="none" stroke="${c.color_forecast}" stroke-width="2.5"/>`);
    }

    // household load
    if (loadPts.length > 1) {
      out.push(`<path d="${smoothPath(loadPts.map((q) => [x(q.t), y(q.w)]))}" fill="none" stroke="${c.color_load}" stroke-width="1.8" stroke-dasharray="2 4" stroke-linecap="round"/>`);
    }

    // actual
    if (actual.length > 1) {
      const a = actual.filter((p) => p.t >= from && p.t <= to);
      if (a.length > 1) out.push(`<path d="${smoothPath(a.map((p) => [x(p.t), y(p.w)]))}" fill="none" stroke="${c.color_actual}" stroke-width="2.5" stroke-linejoin="round"/>`);
    }

    // state of charge: history (solid) + forecast (dashed) + "full" marker
    let socDrawn = false;
    if (showSoc) {
      const past = this._socPoints(from, to).filter((p) => p.t >= from && p.t <= to);
      const bf = this._state(d.siteMap.battery_full_time);
      const fc = (bf?.attributes?.soc_forecast || []).map((p) => ({ t: new Date(p.t).getTime(), v: Number(p.soc) })).filter((p) => p.t >= from && p.t <= to && p.t >= Date.now());
      const nowSoc = num(bf?.attributes?.soc_now ?? this._state(this._socEntity())?.state);
      if (past.length > 1) {
        socDrawn = true;
        out.push(`<polyline points="${past.map((p) => `${x(p.t).toFixed(1)},${ySoc(p.v).toFixed(1)}`).join(" ")}" fill="none" stroke="${c.color_soc}" stroke-width="2"/>`);
      }
      const fut = [...(nowSoc !== null && Date.now() >= from && Date.now() <= to ? [{ t: Date.now(), v: nowSoc }] : []), ...fc];
      const fullAt = bf && !["unknown", "unavailable"].includes(bf.state) ? new Date(bf.state).getTime() : NaN;
      if (Number.isFinite(fullAt) && fullAt > Date.now() && fullAt >= from && fullAt <= to) fut.push({ t: fullAt, v: Number(this._hass.states[d.siteMap.battery_full_time]?.attributes?.soc_forecast?.at(-1)?.soc ?? 100) });
      fut.sort((a, b) => a.t - b.t);
      if (fut.length > 1) {
        socDrawn = true;
        out.push(`<polyline points="${fut.map((p) => `${x(p.t).toFixed(1)},${ySoc(p.v).toFixed(1)}`).join(" ")}" fill="none" stroke="${c.color_soc}" stroke-width="2" stroke-dasharray="5 5"/>`);
      }
      if (Number.isFinite(fullAt) && fullAt >= from && fullAt <= to) {
        const fx = x(fullAt);
        const fy = ySoc(fut.at(-1)?.v ?? 100);
        const right = fx < padL + iw * 0.62;
        out.push(`<circle cx="${fx.toFixed(1)}" cy="${fy.toFixed(1)}" r="5" fill="${c.color_soc}" stroke="var(--ho-bg)" stroke-width="2"/>`);
        out.push(`<text x="${(fx + (right ? 9 : -9)).toFixed(1)}" y="${(fy + 16).toFixed(1)}" class="lbl halo" text-anchor="${right ? "start" : "end"}" fill="${c.color_soc}">${esc(L.full_at)} ${this._time(new Date(fullAt))}</text>`);
      }
    }

    // now
    const now = Date.now();
    if (c.show_now_line && now > from && now < to) {
      const nx = x(now);
      out.push(`<line x1="${nx.toFixed(1)}" x2="${nx.toFixed(1)}" y1="${padT}" y2="${padT + ih}" class="now"/>`);
      const p = total.find((q) => q.t <= now && q.t + step > now);
      if (p) out.push(`<circle cx="${nx.toFixed(1)}" cy="${y(p.w).toFixed(1)}" r="4.5" fill="${c.color_forecast}" stroke="var(--ho-bg)" stroke-width="2"/>`);
    }
    out.push(`<line class="hover" x1="0" x2="0" y1="${padT}" y2="${padT + ih}" visibility="hidden"/>`);
    out.push(`</svg>`);

    // legend
    const leg = [`<span><i style="background:${c.color_forecast}"></i>${esc(L.forecast)}</span>`];
    if (bandPts.length > 1) leg.push(`<span><i style="background:${c.color_forecast};opacity:.3"></i>${esc(L.band)}</span>`);
    if (loadPts.length > 1) leg.push(`<span><i style="background:${c.color_load}"></i>${esc(L.load)}</span>`);
    if (actual.length) leg.push(`<span><i style="background:${c.color_actual}"></i>${esc(L.actual)}</span>`);
    if (planeSeries.length) planeSeries.forEach((s, k) => leg.push(`<span><i style="background:${PLANE_COLORS[k % PLANE_COLORS.length]};opacity:.7"></i>${esc(s.name)}</span>`));
    if (socDrawn) leg.push(`<span><i style="background:${c.color_soc}"></i>${esc(L.soc)}</span>`);
    out.push(`<div class="legend">${leg.join("")}</div></div>`);
    this._geom = { W, padL, iw, from, to };
    return out.join("");
  }

  _tiles(d, dayIdx) {
    const c = this._config;
    const L = this._l();
    const tiles = [];
    const st = (key) => this._state(d.siteMap[key]);
    const valid = (s) => s && !["unknown", "unavailable", ""].includes(s.state);
    if (dayIdx < 2) {
      const ws = st(dayIdx === 0 ? "best_window_today" : "best_window_tomorrow");
      if (ws) {
        const body = valid(ws)
          ? `<b>${this._time(new Date(ws.state))}–${this._time(new Date(ws.attributes.end))}</b><small>${this._fmt(num(ws.attributes.surplus_kwh) ?? 0)} ${L.kwh} ${esc(L.surplus)}</small>`
          : `<b>–</b><small>${esc(L.window_none)}</small>`;
        tiles.push(`<button class="tile" data-action="window" data-entity="${esc(ws.entity_id)}"><span class="k" style="color:${c.color_window}">${esc(L.window)}</span>${body}</button>`);
      }
    }
    const bf = st("battery_full_time");
    const fullDay = valid(bf) ? Math.round((startOfDay(new Date(bf.state)).getTime() - startOfDay(new Date()).getTime()) / DAY_MS) : 0;
    if (bf && (dayIdx === 0 || (dayIdx === 1 && fullDay === 1))) {
      const soc = num(bf.attributes?.soc_now ?? this._state(this._socEntity())?.state);
      let main;
      if (valid(bf)) {
        const t = new Date(bf.state);
        const isTomorrow = startOfDay(t).getTime() > startOfDay(new Date()).getTime();
        main = t.getTime() <= Date.now() + 60000 ? esc(L.full_already) : `${esc(L.full_at)} ${this._time(t)}${isTomorrow ? ` (${esc(L.full_tomorrow)})` : ""}`;
      } else main = esc(L.full_not);
      tiles.push(`<button class="tile" data-entity="${esc(bf.entity_id)}"><span class="k" style="color:${c.color_soc}">${esc(L.battery)}</span><b>${main}</b><small>${soc !== null ? `${this._fmt(soc, 0)} % ${esc(L.soc_now)}` : ""}</small></button>`);
    }
    if (dayIdx === 0) {
      const sp = num(st("surplus_today_remaining")?.state);
      if (sp !== null) tiles.push(`<button class="tile" data-entity="${esc(d.siteMap.surplus_today_remaining)}"><span class="k">${esc(L.surplus_left)}</span><b>${this._fmt(sp)} ${L.kwh}</b><small>${esc(L.remaining)}</small></button>`);
    }
    return tiles.length ? `<div class="tiles">${tiles.join("")}</div>` : "";
  }

  _accuracy(d) {
    const L = this._l();
    const items = d.planes
      .map((p) => ({ name: p.name, v: num(this._state(p.map.forecast_error_yesterday)?.state) }))
      .filter((p) => p.v !== null);
    if (!items.length) return "";
    const chip = (p) => {
      const a = Math.abs(p.v);
      const cls = a <= 10 ? "good" : a <= 25 ? "ok" : "bad";
      return `<span class="acc ${cls}">${esc(p.name)} <b>${p.v > 0 ? "+" : ""}${this._fmt(p.v, 0)} %</b></span>`;
    };
    return `<div class="accuracy"><span class="k">${esc(L.accuracy)}</span>${items.map(chip).join("")}</div>`;
  }

  _bindTooltip({ total, step, actual, load }) {
    const svg = this.shadowRoot.querySelector(".chart svg");
    const tip = this.shadowRoot.querySelector(".tip");
    const line = this.shadowRoot.querySelector(".hover");
    if (!svg || !tip || !this._geom) return;
    const L = this._l();
    const c = this._config;
    const { W, padL, iw, from, to } = this._geom;
    const move = (ev) => {
      const r = svg.getBoundingClientRect();
      const vx = ((ev.clientX - r.left) / r.width) * W;
      if (vx < padL || vx > padL + iw) return leave();
      const t = from + ((vx - padL) / iw) * (to - from);
      const f = total.find((p) => p.t <= t && p.t + step > t);
      const a = actual.length ? actual.reduce((best, p) => (Math.abs(p.t - t) < Math.abs(best.t - t) ? p : best), actual[0]) : null;
      const rows = [`<b>${this._time(new Date(t))}</b>`, `<span style="color:${c.color_forecast}">${esc(L.forecast)} ${this._fmt((f?.w || 0) / 1000, 2)} ${L.kw}</span>`];
      if (f && f.lo !== null && f.hi !== null && c.show_band) rows.push(`<span class="muted">${esc(L.range)} ${this._fmt(f.lo / 1000, 2)}–${this._fmt(f.hi / 1000, 2)} ${L.kw}</span>`);
      if (a && Math.abs(a.t - t) < 10 * 60 * 1000) rows.push(`<span style="color:${c.color_actual}">${esc(L.actual)} ${this._fmt(a.w / 1000, 2)} ${L.kw}</span>`);
      if (load) rows.push(`<span class="muted">${esc(L.load)} ${this._fmt(load(t) / 1000, 2)} ${L.kw}</span>`);
      tip.innerHTML = rows.join("");
      tip.hidden = false;
      const wrap = this.shadowRoot.querySelector(".wrap").getBoundingClientRect();
      tip.style.left = `${Math.min(ev.clientX - wrap.left + 12, wrap.width - 160)}px`;
      tip.style.top = `${r.top - wrap.top + 8}px`;
      line.setAttribute("x1", vx.toFixed(1));
      line.setAttribute("x2", vx.toFixed(1));
      line.setAttribute("visibility", "visible");
    };
    const leave = () => {
      tip.hidden = true;
      line.setAttribute("visibility", "hidden");
    };
    svg.addEventListener("pointermove", move);
    svg.addEventListener("pointerleave", leave);
  }


  // ------------------------------------------------------------------ header, tabs, actions

  _views(d) {
    const c = this._config;
    const views = [...DAYS];
    if (c.show_week_tab) views.push("week");
    if (c.show_sky_tab && d.planes.some((p) => p.map.sky_map)) views.push("sky");
    if (c.show_clock_tab && Array.isArray(this._state(d.siteMap.surplus_today_remaining)?.attributes?.plan)) views.splice(3, 0, "clock");
    return views;
  }

  _header(title, d) {
    const c = this._config;
    const L = this._l();
    const out = [`<div class="head"><div class="brand"><span class="logo">${LOGO}</span><span class="title">${esc(title)}</span></div>`];
    if (c.show_day_tabs) {
      out.push(`<div class="tabs" role="tablist">`);
      for (const key of this._views(d)) {
        const on = key === this._day;
        out.push(`<button role="tab" class="tab${on ? " on" : ""}" data-day="${key}" aria-selected="${on}">${esc(L.days[key])}</button>`);
      }
      out.push(`</div>`);
    }
    out.push(`</div>`);
    return out.join("");
  }

  _moreInfo(entityId) {
    if (!entityId) return;
    this.dispatchEvent(new CustomEvent("hass-more-info", { detail: { entityId }, bubbles: true, composed: true }));
  }

  _bindCommon() {
    const root = this.shadowRoot;
    root.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => this._setDay(b.dataset.day)));
    root.querySelectorAll("[data-sky]").forEach((b) => b.addEventListener("click", () => { this._skyIdx = Number(b.dataset.sky); this._render(); }));
    root.querySelectorAll("[data-cursor]").forEach((b) => b.addEventListener("click", () => this._moveCursor(b.dataset.cursor)));
    const ring = root.querySelector("svg.ring");
    if (ring) {
      const pick = (ev) => {
        const r = ring.getBoundingClientRect();
        const dx = ev.clientX - (r.left + r.width / 2);
        const dy = ev.clientY - (r.top + r.height / 2);
        const dist = Math.hypot(dx, dy) / (r.width / 2);
        if (dist < 0.55 || dist > 1.05) return;
        const frac = ((Math.atan2(dx, -dy) / (2 * Math.PI)) + 1) % 1;
        const q = 15 * 60 * 1000;
        const { start, end } = this._clockWindow();
        let t = startOfDay(new Date()).getTime() + frac * this._clockHours() * HOUR_MS;
        if (this._clockHours() === 24 && t < start) t += DAY_MS;
        this._clockCursor = Math.min(Math.max(Math.round(t / q) * q, start), end - q);
        this._render();
      };
      ring.addEventListener("click", pick);
    }
    root.querySelectorAll("[data-action], [data-entity]").forEach((el) => {
      if (el.classList.contains("tab")) return;
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        if (el.dataset.action === "window" && this._config.window_script) this._windowDialog();
        else if (el.dataset.action === "window") {
          const dayIdx = Math.max(DAYS.indexOf(this._day), 0);
          this._moreInfo(el.dataset.entity || this._disc?.siteMap?.[dayIdx === 1 ? "best_window_tomorrow" : "best_window_today"]);
        } else this._moreInfo(el.dataset.entity);
      });
    });
  }

  _windowDialog() {
    const L = this._l();
    const d = this._disc;
    const dayIdx = Math.max(DAYS.indexOf(this._day), 0);
    const ws = this._state(d?.siteMap?.[dayIdx === 1 ? "best_window_tomorrow" : "best_window_today"]);
    if (!ws || ["unknown", "unavailable"].includes(ws.state)) return;
    const wrap = this.shadowRoot.querySelector(".wrap");
    const box = document.createElement("div");
    box.className = "dialog";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    const s = new Date(ws.state);
    const e = new Date(ws.attributes.end);
    box.innerHTML = `<div class="dlg"><b>${esc(L.start_q)}</b><span>${this._time(s)}–${this._time(e)} · ${this._fmt(num(ws.attributes.surplus_kwh) ?? 0)} ${L.kwh} ${esc(L.surplus)}</span><span class="muted">${esc(this._state(this._config.window_script)?.attributes?.friendly_name || this._config.window_script)}</span><div class="btns"><button class="btn ghost" data-x="cancel">${esc(L.cancel)}</button><button class="btn" data-x="ok">${esc(L.start)}</button></div></div>`;
    wrap.appendChild(box);
    const close = () => box.remove();
    box.addEventListener("click", (ev) => { if (ev.target === box) close(); });
    box.querySelector('[data-x="cancel"]').addEventListener("click", close);
    box.querySelector('[data-x="ok"]').addEventListener("click", async () => {
      const btn = box.querySelector('[data-x="ok"]');
      btn.disabled = true;
      try {
        await this._hass.callService("script", "turn_on", {
          entity_id: this._config.window_script,
          variables: { window_start: s.toISOString(), window_end: e.toISOString(), surplus_kwh: num(ws.attributes.surplus_kwh), pv_kwh: num(ws.attributes.pv_kwh) },
        });
        btn.textContent = L.started;
        setTimeout(close, 900);
      } catch (err) {
        console.warn("helios-oracle-card: script", err);
        btn.textContent = L.failed;
        btn.disabled = false;
      }
    });
    box.querySelector('[data-x="ok"]').focus();
  }


  // ------------------------------------------------------------------ energy clock (48 h)

  _plan(d) {
    const raw = this._state(d.siteMap.surplus_today_remaining)?.attributes?.plan;
    if (!Array.isArray(raw) || !raw.length) return [];
    const rows = raw
      .map((p) => ({ t: new Date(p.t).getTime(), m: MODE_COLORS[p.m] ? p.m : "idle", pv: Number(p.pv) || 0, load: Number(p.load) || 0, soc: p.soc === null || p.soc === undefined ? null : Number(p.soc) }))
      .filter((p) => Number.isFinite(p.t))
      .sort((a, b) => a.t - b.t);
    const step = rows.length > 1 ? rows[1].t - rows[0].t : 15 * 60 * 1000;
    return rows.map((p) => ({ ...p, end: p.t + step }));
  }

  _clockHours() {
    const h = this._clockSpan ?? Number(this._config.clock_hours);
    return h === 24 ? 24 : 48;
  }

  /** Time window of the clock: 48 h = today + tomorrow, 24 h = from now on. */
  _clockWindow() {
    const q = 15 * 60 * 1000;
    if (this._clockHours() === 24) {
      const start = Math.floor(Date.now() / q) * q;
      return { start, end: start + DAY_MS };
    }
    const start = startOfDay(new Date()).getTime();
    return { start, end: start + 2 * DAY_MS };
  }

  _moveCursor(how) {
    const q = 15 * 60 * 1000;
    if (how === "span") {
      this._clockSpan = this._clockHours() === 24 ? 48 : 24;
      this._clockCursor = null;
      this._render();
      return;
    }
    const base = this._clockCursor ?? Math.floor(Date.now() / q) * q;
    if (how === "now") this._clockCursor = null;
    else this._clockCursor = base + (how === "+" ? q : -q);
    const { start, end } = this._clockWindow();
    if (this._clockCursor !== null) this._clockCursor = Math.min(Math.max(this._clockCursor, start), end - q);
    this._render();
  }

  _clockView(d) {
    const c = this._config;
    const L = this._l();
    const plan = this._plan(d);
    if (!plan.length) return `<div class="empty">${esc(L.clock_none)}</div>`;
    const day0 = startOfDay(new Date()).getTime();
    const hours = this._clockHours();
    const span = hours * HOUR_MS;
    const win = this._clockWindow();
    const now = Date.now();
    const cursor = this._clockCursor ?? now;
    const isNow = this._clockCursor == null;
    // geometry (viewBox units)
    const S = 320, cx = 160, cy = 160, R = 134, W = 26, rIn = R - W;
    // 48 h: angle runs over today + tomorrow; 24 h: a normal dial, the next 24 h overwrite the past
    const ang = (t) => ((((t - day0) % span) + span) % span / span) * 2 * Math.PI;
    const pt = (a, r) => [cx + r * Math.sin(a), cy - r * Math.cos(a)];
    const arc = (t0, t1, r0, r1) => {
      const a0 = ang(t0), a1 = a0 + Math.min((t1 - t0) / span, 0.9999) * 2 * Math.PI;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      const [x0, y0] = pt(a0, r1), [x1, y1] = pt(a1, r1), [x2, y2] = pt(a1, r0), [x3, y3] = pt(a0, r0);
      return `M${x0.toFixed(2)},${y0.toFixed(2)} A${r1},${r1} 0 ${big} 1 ${x1.toFixed(2)},${y1.toFixed(2)} L${x2.toFixed(2)},${y2.toFixed(2)} A${r0},${r0} 0 ${big} 0 ${x3.toFixed(2)},${y3.toFixed(2)} Z`;
    };
    // merge slots into segments (past = grey)
    const segs = [];
    // 24 h: the dial starts exactly at "now" (no past part); 48 h: today + tomorrow, past in grey
    const segStart = hours === 24 ? now : win.start;
    const segEnd = hours === 24 ? now + DAY_MS : win.end;
    for (const p of plan) {
      const from = Math.max(p.t, segStart), to = Math.min(p.end, segEnd);
      if (to <= from) continue;
      const parts = from < now && to > now ? [[from, now, "past"], [now, to, p.m]] : [[from, to, to <= now ? "past" : p.m]];
      for (const [a, b, m] of parts) {
        const last = segs[segs.length - 1];
        if (last && last.m === m && Math.abs(last.to - a) < 1000) last.to = b;
        else segs.push({ from: a, to: b, m });
      }
    }
    const out = [`<div class="clock">`];
    const curDate = new Date(cursor);
    const tomorrow = cursor >= day0 + DAY_MS;
    out.push(`<div class="chead"><span class="ctitle">${esc(L.clock_title)}</span><div class="cbtns">
      <button class="cbtn span" data-cursor="span" aria-label="${esc(L.clock_span)}" title="${esc(L.clock_span)}">${hours} h</button>
      <button class="cbtn" data-cursor="-" aria-label="−15 min">−15</button>
      <button class="cbtn${isNow ? " on" : ""}" data-cursor="now">${esc(L.clock_now)}</button>
      <button class="cbtn" data-cursor="+" aria-label="+15 min">+15</button></div></div>`);
    // next change after the cursor
    const curIdx = plan.findIndex((p) => p.t <= cursor && p.end > cursor);
    const cur = plan[curIdx] || null;
    let next = null;
    if (cur) for (let i = curIdx + 1; i < plan.length; i++) if (plan[i].m !== cur.m) { next = plan[i]; break; }
    const nextLbl = next ? `${esc(L.clock_then)} · ${startOfDay(new Date(next.t)).getTime() > startOfDay(curDate).getTime() ? esc(L.clock_tomorrow) + " " : ""}${this._time(new Date(next.t))} · <b style="color:${MODE_COLORS[next.m]}">${esc(L.modes[next.m])}</b>` : "&nbsp;";
    out.push(`<div class="cnext">${nextLbl}</div>`);
    // ring
    const svg = [`<svg class="ring" viewBox="0 0 ${S} ${S}" role="img" aria-label="${esc(L.clock_title)}">`];
    svg.push(`<circle cx="${cx}" cy="${cy}" r="${R - W / 2}" fill="none" stroke="var(--ho-tile)" stroke-width="${W}"/>`);
    for (const g of segs) {
      const color = g.m === "past" ? "var(--ho-past)" : MODE_COLORS[g.m];
      svg.push(`<path d="${arc(g.from, g.to, rIn, R)}" fill="${color}" stroke="var(--ho-bg)" stroke-width="1"><title>${this._time(new Date(g.from))}–${this._time(new Date(g.to))} · ${esc(g.m === "past" ? L.clock_past : L.modes[g.m])}</title></path>`);
    }
    // hour ticks + labels
    const every = hours === 24 ? 3 : 6;
    for (let h = 0; h < hours; h++) {
      const a = ((h * HOUR_MS) / span) * 2 * Math.PI;
      const long = h % every === 0;
      const [x0, y0] = pt(a, rIn - 5), [x1, y1] = pt(a, rIn - (long ? 14 : 9));
      svg.push(`<line x1="${x0.toFixed(1)}" y1="${y0.toFixed(1)}" x2="${x1.toFixed(1)}" y2="${y1.toFixed(1)}" stroke="var(--ho-muted)" stroke-width="${long ? 1.6 : 0.8}" opacity="${long ? 0.9 : 0.5}"/>`);
      if (long) {
        const [lx, ly] = pt(a, R + 13);
        svg.push(`<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" class="clbl" text-anchor="middle">${String(h % 24).padStart(2, "0")}</text>`);
      }
    }
    // "now": start (and in 24 h mode also end) of the window
    if (hours === 24 || !isNow) {
      const na = ang(now);
      const [nx0, ny0] = pt(na, rIn - 2), [nx1, ny1] = pt(na, R + 2);
      svg.push(`<line x1="${nx0.toFixed(1)}" y1="${ny0.toFixed(1)}" x2="${nx1.toFixed(1)}" y2="${ny1.toFixed(1)}" stroke="var(--ho-bg)" stroke-width="4"/>`);
      svg.push(`<line x1="${nx0.toFixed(1)}" y1="${ny0.toFixed(1)}" x2="${nx1.toFixed(1)}" y2="${ny1.toFixed(1)}" stroke="var(--ho-fg)" stroke-width="1.4" opacity=".75"/>`);
    }
    // cursor hand
    const ca = ang(cursor);
    const [hx0, hy0] = pt(ca, rIn - 6), [hx1, hy1] = pt(ca, R + 6), [kx, ky] = pt(ca, R - W / 2);
    svg.push(`<line x1="${hx0.toFixed(1)}" y1="${hy0.toFixed(1)}" x2="${hx1.toFixed(1)}" y2="${hy1.toFixed(1)}" stroke="var(--ho-fg)" stroke-width="3.2" stroke-linecap="round"/>`);
    svg.push(`<circle cx="${kx.toFixed(1)}" cy="${ky.toFixed(1)}" r="8" fill="var(--ho-fg)" stroke="var(--ho-bg)" stroke-width="2.5"/>`);
    // centre
    const socEnt = this._state(this._socEntity());
    let soc = null;
    if (isNow) soc = num(socEnt?.state ?? this._state(d.siteMap.battery_full_time)?.attributes?.soc_now);
    else if (cursor > now) soc = cur?.soc ?? null;
    else {
      const past = this._socPoints(day0, now).filter((p) => p.t <= cursor);
      soc = past.length ? past[past.length - 1].v : null;
    }
    let pv = cur?.pv ?? null;
    if (isNow && c.actual_entity) {
      const st = this._state(c.actual_entity);
      const unit = (st?.attributes?.unit_of_measurement || "W").toLowerCase();
      const v = num(st?.state);
      if (v !== null) pv = v * (unit === "kw" ? 1000 : 1);
    }
    const load = cur?.load ?? null;
    const net = pv !== null && load !== null ? pv - load : null;
    const mode = cur ? (cur.end <= now ? "past" : cur.m) : null;
    const W_ = (w) => `${this._fmt(Math.abs(w), 0)} W`;
    const lines = [];
    if (pv !== null) lines.push(`<tspan x="${cx}" dy="0" fill="#F5C542">${esc(L.clock_sun)} · ${W_(pv)}</tspan>`);
    if (load !== null) lines.push(`<tspan x="${cx}" dy="17">${esc(L.clock_load)} · ${W_(load)}</tspan>`);
    if (net !== null && mode && mode !== "past" && mode !== "idle") {
      const lbl = { charge: L.clock_charge, discharge: L.clock_discharge, import: L.clock_grid_in, export: L.clock_grid_out }[mode];
      const arrow = mode === "import" ? "↓ " : mode === "export" ? "↑ " : "";
      lines.push(`<tspan x="${cx}" dy="17" fill="${MODE_COLORS[mode]}">${arrow}${esc(lbl)} · ${W_(net)}</tspan>`);
    }
    if (isNow && c.price_entity) {
      const ps = this._state(c.price_entity);
      const pvl = num(ps?.state);
      if (pvl !== null) lines.push(`<tspan x="${cx}" dy="17" class="cmuted">${esc(L.clock_price)} · ${this._fmt(pvl, pvl < 1 ? 3 : 2)} ${esc(ps.attributes?.unit_of_measurement || "")}</tspan>`);
    }
    if (tomorrow) svg.push(`<text x="${cx}" y="${cy - 76}" class="cday" text-anchor="middle">${esc(L.clock_tomorrow)}</text>`);
    svg.push(`<text x="${cx}" y="${cy - 40}" class="ctime" text-anchor="middle">${this._time(curDate)}</text>`);
    if (soc !== null) {
      const bw = 26, bh = 13, bx = cx - 40, by = cy - 25;
      svg.push(`<rect x="${bx}" y="${by}" width="${bw}" height="${bh}" rx="3" fill="none" stroke="#3EE6B0" stroke-width="2"/><rect x="${bx + bw}" y="${by + 4}" width="3" height="5" rx="1" fill="#3EE6B0"/><rect x="${bx + 2.5}" y="${by + 2.5}" width="${((bw - 5) * Math.min(Math.max(soc, 0), 100)) / 100}" height="${bh - 5}" rx="1.5" fill="#3EE6B0"/>`);
      svg.push(`<text x="${cx + 18}" y="${cy - 13}" class="csoc" text-anchor="middle">${this._fmt(soc, 0)} %</text>`);
    }
    svg.push(`<text x="${cx}" y="${cy + 10}" class="cline" text-anchor="middle">${lines.join("")}</text>`);
    if (mode) svg.push(`<text x="${cx}" y="${cy + 12 + 17 * lines.length + 6}" class="cmode" text-anchor="middle" fill="${mode === "past" ? "var(--ho-muted)" : MODE_COLORS[mode]}">${esc(mode === "past" ? L.clock_past : L.modes[mode])}</text>`);
    svg.push(`</svg>`);
    out.push(svg.join(""));
    out.push(hours === 24
      ? `<div class="cfoot one"><span class="cmuted">${esc(L.clock_next24)} · ${esc(L.clock_hint)}</span></div>`
      : `<div class="cfoot"><span>← ${esc(L.clock_tomorrow)}</span><span class="cmuted">${esc(L.clock_hint)}</span><span>${esc(L.clock_today)} →</span></div>`);
    const present = MODE_ORDER.filter((m) => segs.some((g) => g.m === m));
    const pastChip = segs.some((g) => g.m === "past") ? `<span><i style="background:var(--ho-past)"></i>${esc(L.clock_past)}</span>` : "";
    out.push(`<div class="legend cleg">${present.map((m) => `<span><i style="background:${MODE_COLORS[m]}"></i>${esc(L.modes[m])}</span>`).join("")}${pastChip}</div>`);
    out.push(`</div>`);
    return out.join("");
  }

  // ------------------------------------------------------------------ sky map view

  _skyView(d) {
    const L = this._l();
    const maps = d.planes.filter((p) => p.map.sky_map);
    if (!maps.length) return `<div class="empty">${esc(L.sky_none)}</div>`;
    const idx = Math.min(this._skyIdx || 0, maps.length - 1);
    const st = this._state(maps[idx].map.sky_map);
    const pic = st?.attributes?.entity_picture;
    const src = pic ? (this._hass.hassUrl ? this._hass.hassUrl(pic) : pic) : "";
    const chips = maps.length > 1
      ? `<div class="chips">${maps.map((m, i) => `<button class="chip${i === idx ? " on" : ""}" data-sky="${i}">${esc(m.name)}</button>`).join("")}</div>`
      : "";
    return `${chips}<div class="sky">${src ? `<img src="${esc(src)}" alt="${esc(maps[idx].name)}" data-entity="${esc(maps[idx].map.sky_map)}">` : `<div class="empty">${esc(L.loading)}</div>`}</div><div class="hint">${esc(L.sky_hint)}</div>`;
  }

  // ------------------------------------------------------------------ week view

  async _loadWeek(d) {
    const now = Date.now();
    if (this._week && now - this._week.at < 30 * 60 * 1000) return;
    if (this._weekLoading || !this._hass?.callWS) return;
    this._weekLoading = true;
    const start = addDays(startOfDay(new Date()), -7);
    const week = { at: now, actual: {}, forecast: {} };
    const dayKey = (t) => startOfDay(new Date(t)).getTime();
    try {
      const actualId = this._config.actual_entity;
      if (actualId) {
        const unit = (this._state(actualId)?.attributes?.unit_of_measurement || "W").toLowerCase();
        const factor = unit === "kw" ? 1 : unit === "mw" ? 1000 : 0.001;
        const res = await this._hass.callWS({
          type: "recorder/statistics_during_period",
          start_time: start.toISOString(),
          statistic_ids: [actualId],
          period: "day",
          types: ["mean"],
        });
        for (const row of res?.[actualId] || []) {
          const t = typeof row.start === "number" ? row.start : new Date(row.start).getTime();
          if (row.mean !== null && row.mean !== undefined) week.actual[dayKey(t)] = Number(row.mean) * factor * 24;
        }
      }
      const energyId = d.siteMap.energy_today;
      if (energyId) {
        const res = await this._hass.callWS({
          type: "history/history_during_period",
          start_time: start.toISOString(),
          entity_ids: [energyId],
          minimal_response: true,
          no_attributes: true,
          significant_changes_only: false,
        });
        // forecast of a day = value of "energy today" at 05:00 that morning (before the sun, i.e. day-ahead)
        const pts = (res?.[energyId] || [])
          .map((p) => ({ t: typeof p.lu === "number" ? p.lu * 1000 : new Date(p.last_updated ?? p.last_changed).getTime(), v: num(p.s ?? p.state) }))
          .filter((p) => p.v !== null);
        for (let i = 0; i < 7; i++) {
          const day = addDays(start, i).getTime();
          const at = day + 5 * HOUR_MS;
          const before = pts.filter((p) => p.t >= day && p.t <= at).at(-1) || pts.find((p) => p.t > at && p.t < day + DAY_MS);
          if (before) week.forecast[day] = before.v;
        }
      }
    } catch (err) {
      console.warn("helios-oracle-card: week", err);
    } finally {
      this._weekLoading = false;
    }
    this._week = week;
    if (this._day === "week") this._render();
  }

  _weekView(d, total) {
    const c = this._config;
    const L = this._l();
    if (!this._week) return `<div class="empty">${esc(L.loading)}</div>`;
    const today = startOfDay(new Date()).getTime();
    const step = total.length > 1 ? total[1].t - total[0].t : 15 * 60 * 1000;
    const sumDay = (day, key) => total.filter((p) => p.t >= day && p.t < day + DAY_MS).reduce((a, p) => a + ((p[key] ?? p.w) * step) / HOUR_MS, 0) / 1000;
    const todayActual = c.actual_entity ? this._actualPoints(today, today + DAY_MS).reduce((a, p) => a + (p.w * (p.to - p.from)) / HOUR_MS, 0) / 1000 : null;
    const rows = [];
    for (let i = -7; i <= 2; i++) {
      const day = addDays(new Date(today), i).getTime();
      const future = i >= 0;
      const fc = future ? [num(this._state(d.siteMap.energy_today)?.state), num(this._state(d.siteMap.energy_tomorrow)?.state), num(this._state(d.siteMap.energy_day_after_tomorrow)?.state)][i] ?? sumDay(day, "w") : this._week.forecast[day] ?? null;
      const act = i < 0 ? this._week.actual[day] ?? null : i === 0 ? todayActual : null;
      const hasBand = future && total.some((p) => p.t >= day && p.t < day + DAY_MS && p.lo !== null);
      rows.push({ day, i, fc, act, lo: hasBand ? sumDay(day, "lo") : null, hi: hasBand ? sumDay(day, "hi") : null });
    }
    const maxV = Math.max(...rows.flatMap((r) => [r.fc, r.act, r.hi].filter((v) => v !== null)), 0.5);
    const W = Math.max(260, (this._width || this.clientWidth || 480) - 24);
    const H = Math.max(160, Number(c.chart_height) || 220);
    const padL = 34;
    const padB = 34;
    const padT = 28;
    const ih = H - padT - padB;
    const gw = (W - padL - 6) / rows.length;
    const bw = Math.min(14, gw * 0.32);
    const yStep = niceStep(maxV * 1.08);
    const yMax = yStep * 4;
    const y = (v) => padT + ih - (Math.min(v, yMax) / yMax) * ih;
    const out = [`<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(L.week_title)}" style="height:${H}px">`];
    for (let k = 0; k <= 4; k++) {
      const v = yStep * k;
      out.push(`<line x1="${padL}" x2="${W - 6}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="grid"/>`);
      out.push(`<text x="${padL - 6}" y="${(y(v) + 4).toFixed(1)}" class="ax" text-anchor="end">${this._fmt(v, k === 0 || Number.isInteger(yStep) ? 0 : 1)}</text>`);
    }
    out.push(`<text x="${padL - 6}" y="${padT - 14}" class="ax" text-anchor="end">${L.kwh}</text>`);
    const errs = [];
    rows.forEach((r, k) => {
      const cx = padL + gw * k + gw / 2;
      if (r.i === 0) out.push(`<rect x="${(cx - gw / 2 + 1).toFixed(1)}" y="${padT - 4}" width="${(gw - 2).toFixed(1)}" height="${ih + 4}" rx="6" fill="var(--ho-tile)"/>`);
      const hasAct = r.act !== null && r.act !== undefined;
      const fx = hasAct ? cx - bw - 1 : cx - bw / 2;
      if (r.fc !== null) {
        const opacity = r.i > 0 ? ".55" : "1";
        out.push(`<rect x="${fx.toFixed(1)}" y="${y(r.fc).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0) - y(r.fc)).toFixed(1)}" rx="3" fill="${c.color_forecast}" fill-opacity="${opacity}"/>`);
        if (r.lo !== null && r.hi !== null) {
          const wx = fx + bw / 2;
          out.push(`<line x1="${wx.toFixed(1)}" x2="${wx.toFixed(1)}" y1="${y(r.hi).toFixed(1)}" y2="${y(r.lo).toFixed(1)}" stroke="var(--ho-fg)" stroke-width="1.5" opacity=".7"/>`);
          for (const v of [r.lo, r.hi]) out.push(`<line x1="${(wx - 4).toFixed(1)}" x2="${(wx + 4).toFixed(1)}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" stroke="var(--ho-fg)" stroke-width="1.5" opacity=".7"/>`);
        }
      }
      if (hasAct) out.push(`<rect x="${(cx + 1).toFixed(1)}" y="${y(r.act).toFixed(1)}" width="${bw.toFixed(1)}" height="${(y(0) - y(r.act)).toFixed(1)}" rx="3" fill="${c.color_actual}"/>`);
      if (r.i < 0 && r.fc && r.act) {
        const e = ((r.fc - r.act) / r.act) * 100;
        errs.push(Math.abs(e));
        const col = Math.abs(e) <= 10 ? "#2FD38A" : Math.abs(e) <= 25 ? "#F5A524" : "#FF6B6B";
        out.push(`<text x="${cx.toFixed(1)}" y="${(Math.min(y(r.fc), y(r.act)) - 5).toFixed(1)}" class="tiny" text-anchor="middle" fill="${col}">${e > 0 ? "+" : ""}${this._fmt(e, 0)}</text>`);
      }
      const dt = new Date(r.day);
      const wd = new Intl.DateTimeFormat(this._locale(), { weekday: "short" }).format(dt).replace(".", "");
      out.push(`<text x="${cx.toFixed(1)}" y="${H - 18}" class="ax${r.i === 0 ? " strong" : ""}" text-anchor="middle">${esc(wd)}</text>`);
      out.push(`<text x="${cx.toFixed(1)}" y="${H - 4}" class="tiny muted" text-anchor="middle">${dt.getDate()}.</text>`);
    });
    out.push(`</svg>`);
    const leg = [`<span><i style="background:${c.color_forecast}"></i>${esc(L.forecast)}</span>`];
    if (c.actual_entity) leg.push(`<span><i style="background:${c.color_actual}"></i>${esc(L.actual)}</span>`);
    if (rows.some((r) => r.lo !== null)) leg.push(`<span><i class="whisker"></i>${esc(L.band)}</span>`);
    out.push(`<div class="legend">${leg.join("")}</div></div>`);
    const info = [];
    if (errs.length) info.push(`<span class="acc ${errs.reduce((a, b) => a + b, 0) / errs.length <= 10 ? "good" : errs.reduce((a, b) => a + b, 0) / errs.length <= 25 ? "ok" : "bad"}">${esc(L.week_err)} <b>±${this._fmt(errs.reduce((a, b) => a + b, 0) / errs.length, 0)} %</b></span>`);
    if (!c.actual_entity) info.push(`<span class="muted">${esc(L.week_none)}</span>`);
    if (info.length) out.push(`<div class="accuracy">${info.join("")}</div>`);
    return out.join("");
  }

  // ------------------------------------------------------------------ compact layout

  _renderCompact(d, total) {
    const c = this._config;
    const L = this._l();
    const today = startOfDay(new Date()).getTime();
    const step = total.length > 1 ? total[1].t - total[0].t : 15 * 60 * 1000;
    const pts = total.filter((p) => p.t >= today && p.t < today + DAY_MS);
    const sv = (key) => num(this._state(d.siteMap[key])?.state);
    const energy = sv("energy_today") ?? pts.reduce((a, p) => a + (p.w * step) / HOUR_MS, 0) / 1000;
    const remaining = sv("energy_today_remaining");
    const chips = [];
    const sub = `${esc(c.title || L.days.today)}${remaining !== null ? ` · ${esc(L.remaining)} ${this._fmt(remaining)}` : ""}`;
    const ws = this._state(d.siteMap.best_window_today);
    if (ws && !["unknown", "unavailable"].includes(ws.state)) chips.push(`<button class="chip" data-action="window" data-entity="${esc(ws.entity_id)}" style="color:${c.color_window}">${this._time(new Date(ws.state))}–${this._time(new Date(ws.attributes.end))}</button>`);
    const bf = this._state(d.siteMap.battery_full_time);
    if (bf && !["unknown", "unavailable"].includes(bf.state)) chips.push(`<button class="chip" data-entity="${esc(bf.entity_id)}" style="color:${c.color_soc}">${esc(L.full_short)} ${this._time(new Date(bf.state))}</button>`);
    // sparkline
    const sunny = pts.filter((p) => p.w > 1);
    const from = sunny.length ? sunny[0].t - HOUR_MS / 2 : today + 7 * HOUR_MS;
    const to = sunny.length ? sunny.at(-1).t + step + HOUR_MS / 2 : today + 18 * HOUR_MS;
    const actual = c.show_actual && c.actual_entity ? this._actualPoints(today, today + DAY_MS) : [];
    const maxW = Math.max(...pts.map((p) => p.w), ...actual.map((p) => p.w), 1);
    const W = 120;
    const H = 44;
    const x = (t) => ((t - from) / (to - from)) * W;
    const y = (w) => H - 2 - (w / maxW) * (H - 6);
    const inR = pts.filter((p) => p.t + step >= from && p.t <= to);
    const line = inR.map((p) => [x(p.t + step / 2), y(p.w)]);
    let spark = "";
    if (line.length > 1) {
      spark += `<path d="${smoothPath(line)} L${line.at(-1)[0].toFixed(1)},${H} L${line[0][0].toFixed(1)},${H} Z" fill="${c.color_forecast}" fill-opacity=".25"/><path d="${smoothPath(line)}" fill="none" stroke="${c.color_forecast}" stroke-width="2"/>`;
      const a = actual.filter((p) => p.t >= from && p.t <= to);
      if (a.length > 1) spark += `<path d="${smoothPath(a.map((p) => [x(p.t), y(p.w)]))}" fill="none" stroke="${c.color_actual}" stroke-width="2"/>`;
      const now = Date.now();
      if (now > from && now < to) spark += `<line x1="${x(now).toFixed(1)}" x2="${x(now).toFixed(1)}" y1="0" y2="${H}" class="now"/>`;
    }
    this.shadowRoot.innerHTML = `${this._style()}<ha-card><div class="wrap compact" style="${this._themeVars()}">
<span class="logo">${LOGO}</span>
<button class="cval link" data-entity="${esc(d.siteMap.energy_today || "")}"><span class="val">${this._fmt(energy)}</span><span class="unit">${L.kwh}</span><span class="lbl">${sub}</span></button>
<div class="cchips">${chips.join("")}</div>
<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">${spark}</svg>
</div></ha-card>`;
    this._bindCommon();
  }

  _style() {
    return `<style>
:host{display:block}
${hoThemeCss(this._config.theme)}
ha-card{overflow:hidden}
.wrap{position:relative;padding:16px 16px 14px;color:var(--ho-fg);font-variant-numeric:tabular-nums}
.empty{color:var(--ho-muted);padding:12px 4px;font-size:14px}
.head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:10px}
.brand{display:flex;align-items:center;gap:10px;min-width:0}
.logo{width:28px;height:28px;flex:none}.logo svg{width:100%;height:100%}
.title{font-size:17px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tabs{display:flex;background:var(--ho-tile);border-radius:999px;padding:3px;gap:2px}
.tab{border:0;background:transparent;color:var(--ho-muted);font:inherit;font-size:13px;padding:6px 12px;border-radius:999px;cursor:pointer;min-height:32px}
.tab.on{background:var(--ho-fg);color:var(--ho-bg);font-weight:600}
.tab:focus-visible{outline:2px solid ${this._config.color_forecast};outline-offset:1px}
.stats{display:flex;align-items:flex-end;justify-content:space-between;flex-wrap:wrap;gap:4px 16px;margin:2px 2px 6px}
.big{display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
.big .val{font-size:34px;font-weight:700;line-height:1}
.big .unit{font-size:16px;color:var(--ho-muted)}
.big .lbl{font-size:13px;color:var(--ho-muted);width:100%}
.sub{display:flex;gap:14px;flex-wrap:wrap;font-size:13px;color:var(--ho-muted)}
.sub b{color:var(--ho-fg);font-weight:600}
.chart{position:relative;margin:4px -4px 0}
.chart svg{width:100%;display:block;overflow:visible;touch-action:pan-y}
.grid{stroke:var(--ho-grid);stroke-width:1}
.ax{fill:var(--ho-muted);font-size:13px}
.ax.soc{fill:${this._config.color_soc};opacity:.8}
.lbl{font-size:13px;font-weight:600}
.halo{paint-order:stroke;stroke:var(--ho-bg);stroke-width:4px;stroke-linejoin:round}
.now{stroke:var(--ho-fg);stroke-width:1.5;stroke-dasharray:3 4;opacity:.6}
.hover{stroke:var(--ho-fg);stroke-width:1;opacity:.5}
.legend{display:flex;flex-wrap:wrap;gap:4px 14px;font-size:12px;color:var(--ho-muted);padding:4px 6px 0}
.legend i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;margin-top:12px}
.tile{background:var(--ho-tile);border-radius:12px;padding:10px 12px;display:flex;flex-direction:column;gap:2px;min-width:0}
.tile .k{font-size:12px;color:var(--ho-muted);font-weight:600}
.tile b{font-size:16px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tile small{font-size:12px;color:var(--ho-muted)}
.accuracy{display:flex;flex-wrap:wrap;align-items:center;gap:6px 8px;margin-top:10px;font-size:12px}
.accuracy .k{color:var(--ho-muted);font-weight:600;margin-right:2px}
.acc{padding:3px 8px;border-radius:999px;background:var(--ho-tile)}
.acc.good b{color:#2FD38A}.acc.ok b{color:#F5A524}.acc.bad b{color:#FF6B6B}
.tip{position:absolute;pointer-events:none;background:var(--ho-bg);border:1px solid var(--ho-grid);box-shadow:0 4px 14px rgba(0,0,0,.25);border-radius:10px;padding:8px 10px;font-size:12px;display:flex;flex-direction:column;gap:2px;min-width:130px;z-index:2}
.tip[hidden]{display:none}
button.link,button.tile,button.chip{font:inherit;color:inherit;text-align:left;border:0;cursor:pointer}
button.link{background:none;padding:0;display:flex;align-items:baseline;gap:6px;flex-wrap:wrap}
button.tile:hover,button.chip:hover,button.link:hover .val{filter:brightness(1.12)}
button.tile:focus-visible,button.chip:focus-visible,button.link:focus-visible{outline:2px solid ${this._config.color_forecast};outline-offset:2px}
.range{white-space:nowrap}
.muted{color:var(--ho-muted)}
.wband{cursor:pointer}
.tiny{font-size:11px;font-weight:600}
text.muted{fill:var(--ho-muted)}
.clock{display:flex;flex-direction:column;align-items:stretch;gap:2px;--ho-past:rgba(140,150,170,.45)}
.chead{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}
.ctitle{font-size:16px;font-weight:600}
.cbtns{display:flex;gap:6px}
.cbtn{font:inherit;font-size:14px;font-weight:600;border:0;border-radius:999px;background:var(--ho-tile);color:var(--ho-fg);min-width:52px;min-height:40px;padding:0 12px;cursor:pointer}
.cbtn.on{background:var(--ho-fg);color:var(--ho-bg)}
.cbtn:focus-visible{outline:2px solid ${this._config.color_forecast};outline-offset:2px}
.cnext{text-align:center;font-size:13px;color:var(--ho-muted);margin-top:8px}
.cnext b{font-weight:600}
svg.ring{width:100%;max-width:380px;align-self:center;display:block;cursor:pointer;overflow:visible}
.clbl{fill:var(--ho-fg);font-size:11px;font-weight:600}
.ctime{fill:var(--ho-fg);font-size:34px;font-weight:700}
.csoc{fill:#3EE6B0;font-size:22px;font-weight:700}
.cday{fill:var(--ho-muted);font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase}
.cline{fill:var(--ho-fg);font-size:12.5px;font-weight:500}
.cmode{font-size:14px;font-weight:700}
.cmuted{fill:var(--ho-muted);color:var(--ho-muted)}
.cfoot{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:12px;color:var(--ho-fg);margin-top:2px}
.cfoot .cmuted{font-size:11px;text-align:center}
.cfoot.one{justify-content:center}
.cbtn.span{min-width:58px;font-size:13px;color:var(--ho-muted)}
.cleg{justify-content:center;margin-top:6px}
.ax.strong{fill:var(--ho-fg);font-weight:700}
.legend i.whisker{width:2px;height:12px;background:var(--ho-fg);opacity:.7;border-radius:1px;margin:0 9px 0 4px}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:2px 0 10px}
.wrap .chip{background:var(--ho-tile);border-radius:999px;padding:6px 12px;font-size:13px;min-height:32px}
.wrap .chip.on{background:var(--ho-fg);color:var(--ho-bg);font-weight:600}
.sky{display:flex;justify-content:center}
.sky img{width:100%;max-width:460px;height:auto;border-radius:16px;cursor:zoom-in}
.hint{font-size:12px;color:var(--ho-muted);text-align:center;margin-top:8px}
.dialog{position:absolute;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;z-index:5;border-radius:inherit}
.dlg{background:var(--ho-bg);color:var(--ho-fg);border-radius:16px;padding:18px;max-width:300px;display:flex;flex-direction:column;gap:8px;box-shadow:0 10px 30px rgba(0,0,0,.35)}
.btns{display:flex;justify-content:flex-end;gap:8px;margin-top:6px}
.btn{font:inherit;font-weight:600;border:0;border-radius:999px;padding:8px 16px;min-height:40px;cursor:pointer;background:${this._config.color_window};color:#0b1a12}
.btn.ghost{background:var(--ho-tile);color:var(--ho-fg)}
.wrap.compact{display:flex;align-items:center;gap:12px;padding:12px 14px;flex-wrap:nowrap}
.compact .logo{width:30px;height:30px}
.cval .val{font-size:24px;font-weight:700}
.cval .unit{font-size:13px;color:var(--ho-muted)}
.cval .lbl{font-size:12px;color:var(--ho-muted);width:100%}
.cchips{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:13px;color:var(--ho-muted);flex:1 1 0;min-width:0;justify-content:center}
.cchips b{color:var(--ho-fg)}
.wrap .cchips .chip{padding:4px 9px;min-height:30px;font-size:12px;font-weight:600}
.spark{width:120px;height:44px;flex:none;margin-left:auto}
</style>`;
  }
}

// ------------------------------------------------------------------ editor

const ED = {
  de: {
    sections: { source: "Quelle", display: "Anzeige", chart: "Diagramm", colors: "Farben", advanced: "Erweitert" },
    labels: {
      device: "Helios-Oracle-Gerät (Anlage)",
      forecast_entity: "Prognose-Sensor (optional, überschreibt das Gerät)",
      actual_entity: "Ist-Leistung PV gesamt",
      soc_entity: "Batterie-Ladestand",
      price_entity: "Strompreis (optional)",
      show_clock_tab: "Tab „Uhr“ (Energieuhr)",
      clock_hours: "Energieuhr: Zeitraum",
      window_script: "Skript für das beste Zeitfenster",
      title: "Titel",
      layout: "Layout",
      default_day: "Start-Ansicht",
      language: "Sprache",
      theme: "Darstellung",
      show_header: "Kopfzeile",
      show_day_tabs: "Tage umschalten",
      show_stats: "Kennzahlen",
      show_tiles: "Kacheln",
      show_accuracy: "Prognosegüte",
      show_week_tab: "Tab „Woche“",
      show_sky_tab: "Tab „Himmel“",
      chart_height: "Diagrammhöhe",
      auto_range: "Nur Sonnenstunden zeigen",
      show_actual: "Ist-Kurve",
      show_band: "Bandbreite",
      show_load: "Verbrauch",
      show_planes: "Flächen gestapelt",
      show_window: "Bestes Zeitfenster",
      show_soc: "Batterie-Ladestand",
      show_now_line: "Jetzt-Linie",
      color_forecast: "Prognose",
      color_actual: "Ist",
      color_window: "Zeitfenster",
      color_soc: "Ladestand",
      color_load: "Verbrauch",
      refresh_minutes: "Verlauf neu laden alle",
    },
    helpers: {
      device: "Das Anlagen-Gerät von Helios Oracle – die Sensoren werden automatisch gefunden",
      actual_entity: "Leistung in W oder kW – für die Ist-Kurve und „bisher“",
      soc_entity: "Für den Ladestand-Verlauf des Tages (die Prognose kommt von Helios Oracle)",
      window_script: "Wird beim Tippen auf das Zeitfenster nach Rückfrage gestartet – mit den Variablen window_start, window_end, surplus_kwh, pv_kwh",
    },
    opts: { today: "Heute", tomorrow: "Morgen", day_after: "Übermorgen", clock: "Uhr", week: "Woche", sky: "Himmel", h48: "48 h – heute + morgen", h24: "24 h – ab jetzt", auto: "Automatisch", de: "Deutsch", en: "English", dark: "Dunkel", light: "Hell", full: "Voll", compact: "Kompakt" },
  },
  en: {
    sections: { source: "Source", display: "Display", chart: "Chart", colors: "Colours", advanced: "Advanced" },
    labels: {
      device: "Helios Oracle device (site)",
      forecast_entity: "Forecast sensor (optional, overrides the device)",
      actual_entity: "Actual PV power (total)",
      soc_entity: "Battery state of charge",
      price_entity: "Electricity price (optional)",
      show_clock_tab: "\"Clock\" tab (energy clock)",
      clock_hours: "Energy clock: period",
      window_script: "Script for the best time window",
      title: "Title",
      layout: "Layout",
      default_day: "Start view",
      language: "Language",
      theme: "Theme",
      show_header: "Header",
      show_day_tabs: "Day tabs",
      show_stats: "Key figures",
      show_tiles: "Tiles",
      show_accuracy: "Forecast accuracy",
      show_week_tab: "\"Week\" tab",
      show_sky_tab: "\"Sky\" tab",
      chart_height: "Chart height",
      auto_range: "Sun hours only",
      show_actual: "Actual curve",
      show_band: "Forecast range",
      show_load: "Consumption",
      show_planes: "Stack planes",
      show_window: "Best time window",
      show_soc: "Battery state of charge",
      show_now_line: "Now line",
      color_forecast: "Forecast",
      color_actual: "Actual",
      color_window: "Time window",
      color_soc: "State of charge",
      color_load: "Consumption",
      refresh_minutes: "Reload history every",
    },
    helpers: {
      device: "The site device of Helios Oracle – its sensors are found automatically",
      actual_entity: "Power in W or kW – for the actual curve and \"so far\"",
      soc_entity: "For today's charge history (the forecast comes from Helios Oracle)",
      window_script: "Started after a confirmation when you tap the time window – with the variables window_start, window_end, surplus_kwh, pv_kwh",
    },
    opts: { today: "Today", tomorrow: "Tomorrow", day_after: "Day after tomorrow", clock: "Clock", week: "Week", sky: "Sky", h48: "48 h – today + tomorrow", h24: "24 h – from now", auto: "Automatic", de: "Deutsch", en: "English", dark: "Dark", light: "Light", full: "Full", compact: "Compact" },
  },
};

class HeliosOracleCardEditor extends HTMLElement {
  setConfig(config) {
    this._config = { ...config };
    this._render();
  }

  set hass(hass) {
    this._hass = hass;
    if (this._form) this._form.hass = hass;
  }

  _l() {
    const l = this._config?.language;
    if (l === "de" || l === "en") return ED[l];
    const h = (this._hass?.locale?.language || this._hass?.language || "de").toLowerCase();
    return h.startsWith("de") ? ED.de : ED.en;
  }

  _schema() {
    const L = this._l();
    const o = L.opts;
    const sel = (pairs) => ({ select: { mode: "dropdown", options: pairs.map(([value, label]) => ({ value, label })) } });
    const bool = { boolean: {} };
    const grid = (schema) => ({ name: "", type: "grid", schema });
    const sec = (name, icon, schema, expanded = false) => ({ name, type: "expandable", flatten: true, expanded, title: L.sections[name], icon, schema });
    return [
      sec("source", "mdi:solar-power-variant", [
        { name: "device", selector: { device: { integration: DOMAIN } } },
        { name: "actual_entity", selector: { entity: { domain: "sensor", device_class: "power" } } },
        { name: "soc_entity", selector: { entity: { domain: "sensor", device_class: "battery" } } },
        { name: "price_entity", selector: { entity: { domain: "sensor" } } },
        { name: "window_script", selector: { entity: { domain: "script" } } },
        { name: "forecast_entity", selector: { entity: { domain: "sensor", integration: DOMAIN } } },
      ], true),
      sec("display", "mdi:view-dashboard-outline", [
        { name: "title", selector: { text: {} } },
        grid([
          { name: "layout", selector: sel([["full", o.full], ["compact", o.compact]]) },
          { name: "default_day", selector: sel([["today", o.today], ["tomorrow", o.tomorrow], ["day_after", o.day_after], ["clock", o.clock], ["week", o.week], ["sky", o.sky]]) },
          { name: "clock_hours", selector: sel([["48", o.h48], ["24", o.h24]]) },
          { name: "language", selector: sel([["auto", o.auto], ["de", o.de], ["en", o.en]]) },
        ]),
        grid([
          { name: "show_header", selector: bool },
          { name: "show_day_tabs", selector: bool },
          { name: "show_stats", selector: bool },
          { name: "show_tiles", selector: bool },
          { name: "show_accuracy", selector: bool },
          { name: "show_clock_tab", selector: bool },
          { name: "show_week_tab", selector: bool },
          { name: "show_sky_tab", selector: bool },
        ]),
      ]),
      sec("chart", "mdi:chart-areaspline", [
        { name: "chart_height", selector: { number: { min: 120, max: 450, step: 10, mode: "slider", unit_of_measurement: "px" } } },
        grid([
          { name: "auto_range", selector: bool },
          { name: "show_actual", selector: bool },
          { name: "show_band", selector: bool },
          { name: "show_load", selector: bool },
          { name: "show_planes", selector: bool },
          { name: "show_window", selector: bool },
          { name: "show_soc", selector: bool },
          { name: "show_now_line", selector: bool },
        ]),
      ]),
      sec("colors", "mdi:palette", [
        { name: "theme", selector: { select: { mode: "dropdown", options: hoThemeOpts(L === ED.de) } } },
        grid(COLOR_KEYS.map((k) => ({ name: k, selector: { color_rgb: {} } }))),
      ]),
      sec("advanced", "mdi:cog", [{ name: "refresh_minutes", selector: { number: { min: 1, max: 60, step: 1, mode: "box", unit_of_measurement: "min" } } }]),
    ];
  }

  _formData() {
    const data = { ...DEFAULTS, ...this._config };
    for (const k of COLOR_KEYS) data[k] = hexToRgb(data[k]) ?? hexToRgb(DEFAULTS[k]);
    data.clock_hours = String(data.clock_hours ?? 48);
    return data;
  }

  _render() {
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => this._l().labels[s.name] ?? s.title ?? s.name;
      this._form.computeHelper = (s) => this._l().helpers[s.name];
      this._form.addEventListener("value-changed", (ev) => this._changed(ev));
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.data = this._formData();
    this._form.schema = this._schema();
  }

  _changed(ev) {
    ev.stopPropagation();
    const out = { type: this._config.type || "custom:helios-oracle-card" };
    for (const [k, val] of Object.entries(ev.detail.value)) {
      if (val === undefined || val === null || val === "" || k === "type") continue;
      const value = COLOR_KEYS.includes(k) && Array.isArray(val) ? rgbToHex(val) : val;
      if (String(value).toLowerCase() === String(DEFAULTS[k]).toLowerCase()) continue;
      out[k] = value;
    }
    this._config = out;
    this._render();
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: out }, bubbles: true, composed: true }));
  }
}

if (!customElements.get("helios-oracle-card")) {
  customElements.define("helios-oracle-card", HeliosOracleCard);
  customElements.define("helios-oracle-card-editor", HeliosOracleCardEditor);
}

window.customCards = window.customCards || [];
window.customCards.push({
  type: "helios-oracle-card",
  name: "Helios Oracle Card",
  description: "PV forecast from Helios Oracle vs. actual power – per plane, best time window, battery charge and forecast accuracy.",
  preview: true,
  documentationURL: "https://github.com/muhkuh666/helios-oracle-card",
});

console.info(`%c HELIOS-ORACLE-CARD %c v${CARD_VERSION} `, "background:#F5A524;color:#000;font-weight:700", "background:#0E1A2B;color:#F4EBD9");
