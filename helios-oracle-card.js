/**
 * Helios Oracle Card – Home Assistant Lovelace Custom Card
 * PV-Prognose von Helios Oracle gegen die Ist-Leistung, je Fläche,
 * mit bestem Zeitfenster, Batterie-Ladeverlauf und Prognosegüte.
 * https://github.com/muhkuh666/helios-oracle-card
 */
const CARD_VERSION = "0.1.0";
const DOMAIN = "helios_oracle";

const HOUR_MS = 3600 * 1000;
const DAY_MS = 24 * HOUR_MS;

const DEFAULTS = {
  // Quelle
  device: "",
  forecast_entity: "",
  actual_entity: "",
  soc_entity: "",
  // Kopf & Darstellung
  title: "",
  default_day: "today", // today | tomorrow | day_after
  language: "auto", // auto | de | en
  theme: "auto", // auto | dark | light
  show_header: true,
  show_day_tabs: true,
  show_stats: true,
  show_tiles: true,
  show_accuracy: true,
  // Diagramm
  chart_height: 220,
  auto_range: true,
  show_actual: true,
  show_planes: false,
  show_window: true,
  show_soc: true,
  show_now_line: true,
  // Farben
  color_forecast: "#F5A524",
  color_actual: "#4FC3F7",
  color_window: "#2FD38A",
  color_soc: "#B388FF",
  // Erweitert
  refresh_minutes: 5,
};
const COLOR_KEYS = ["color_forecast", "color_actual", "color_window", "color_soc"];
const PLANE_COLORS = ["#F5A524", "#FF7A59", "#2EC4B6", "#E9D758", "#5C9EFF", "#C77DFF"];
const DAYS = ["today", "tomorrow", "day_after"];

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
];

const T = {
  de: {
    title: "PV-Prognose",
    days: { today: "Heute", tomorrow: "Morgen", day_after: "Übermorgen" },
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
    days: { today: "Today", tomorrow: "Tomorrow", day_after: "Day after" },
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
  const f = [1, 2, 2.5, 5, 10].find((m) => m * mag >= raw);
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
    if (!this._dayTouched || !DAYS.includes(this._day)) this._day = DAYS.includes(this._config.default_day) ? this._config.default_day : "today";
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
    return f.map((p) => ({ t: new Date(p.t).getTime(), w: Number(p.w) || 0 })).filter((p) => Number.isFinite(p.t)).sort((a, b) => a.t - b.t);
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
    if (c.theme === "dark") return "--ho-bg:#1c1f26;--ho-fg:#e8eaed;--ho-muted:#9aa4b2;--ho-grid:rgba(255,255,255,.08);--ho-tile:rgba(255,255,255,.05);";
    if (c.theme === "light") return "--ho-bg:#ffffff;--ho-fg:#1d2430;--ho-muted:#5f6b7a;--ho-grid:rgba(0,0,0,.08);--ho-tile:rgba(0,0,0,.04);";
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

    if (c.show_header) {
      parts.push(`<div class="head"><div class="brand"><span class="logo">${LOGO}</span><span class="title">${esc(title)}</span></div>`);
      if (c.show_day_tabs) {
        parts.push(`<div class="tabs" role="tablist">`);
        DAYS.forEach((key, i) => {
          parts.push(`<button role="tab" class="tab${i === dayIdx ? " on" : ""}" data-day="${key}" aria-selected="${i === dayIdx}">${esc(L.days[key])}</button>`);
        });
        parts.push(`</div>`);
      }
      parts.push(`</div>`);
    }

    if (c.show_stats) {
      parts.push(`<div class="stats"><div class="big"><span class="val">${this._fmt(dayEnergy)}</span><span class="unit">${L.kwh}</span><span class="lbl">${esc(L.forecast)} · ${esc(L.days[this._day])}</span></div>`);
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
    this.shadowRoot.querySelectorAll(".tab").forEach((b) => b.addEventListener("click", () => this._setDay(b.dataset.day)));
    this._bindTooltip({ total, step, from, to, actual });
  }

  _chart({ total, step, from, to, actual, d, dayIdx }) {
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
    const maxW = Math.max(...pts.map((p) => p.w), ...actual.map((p) => p.w), stackMax, 0);
    const yStep = niceStep((maxW * 1.05) / 1000);
    const yMax = yStep * 4;
    const yDigits = yStep >= 1 ? 0 : yStep >= 0.1 && Math.abs(yStep * 10 - Math.round(yStep * 10)) < 1e-9 ? 1 : 2;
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
        out.push(`<rect x="${x1.toFixed(1)}" y="${padT}" width="${(x2 - x1).toFixed(1)}" height="${ih}" fill="${c.color_window}" fill-opacity=".10"/>`);
        out.push(`<line x1="${x1.toFixed(1)}" x2="${x2.toFixed(1)}" y1="${padT - 2}" y2="${padT - 2}" stroke="${c.color_window}" stroke-width="3" stroke-linecap="round"/>`);
        out.push(`<text x="${((x1 + x2) / 2).toFixed(1)}" y="${padT - 9}" class="lbl" text-anchor="middle" fill="${c.color_window}">${this._time(new Date(s))}–${this._time(new Date(e))}</text>`);
      }
    }

    // forecast: stacked planes or single area
    const mid = (p) => p.t + step / 2;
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
        tiles.push(`<div class="tile"><span class="k" style="color:${c.color_window}">${esc(L.window)}</span>${body}</div>`);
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
      tiles.push(`<div class="tile"><span class="k" style="color:${c.color_soc}">${esc(L.battery)}</span><b>${main}</b><small>${soc !== null ? `${this._fmt(soc, 0)} % ${esc(L.soc_now)}` : ""}</small></div>`);
    }
    if (dayIdx === 0) {
      const sp = num(st("surplus_today_remaining")?.state);
      if (sp !== null) tiles.push(`<div class="tile"><span class="k">${esc(L.surplus_left)}</span><b>${this._fmt(sp)} ${L.kwh}</b><small>${esc(L.remaining)}</small></div>`);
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

  _bindTooltip({ total, step, actual }) {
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
      if (a && Math.abs(a.t - t) < 10 * 60 * 1000) rows.push(`<span style="color:${c.color_actual}">${esc(L.actual)} ${this._fmt(a.w / 1000, 2)} ${L.kw}</span>`);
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

  _style() {
    return `<style>
:host{display:block}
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
      title: "Titel",
      default_day: "Start-Ansicht",
      language: "Sprache",
      theme: "Darstellung",
      show_header: "Kopfzeile",
      show_day_tabs: "Tage umschalten",
      show_stats: "Kennzahlen",
      show_tiles: "Kacheln",
      show_accuracy: "Prognosegüte",
      chart_height: "Diagrammhöhe",
      auto_range: "Nur Sonnenstunden zeigen",
      show_actual: "Ist-Kurve",
      show_planes: "Flächen gestapelt",
      show_window: "Bestes Zeitfenster",
      show_soc: "Batterie-Ladestand",
      show_now_line: "Jetzt-Linie",
      color_forecast: "Prognose",
      color_actual: "Ist",
      color_window: "Zeitfenster",
      color_soc: "Ladestand",
      refresh_minutes: "Verlauf neu laden alle",
    },
    helpers: {
      device: "Das Anlagen-Gerät von Helios Oracle – die Sensoren werden automatisch gefunden",
      actual_entity: "Leistung in W oder kW – für die Ist-Kurve und „bisher“",
      soc_entity: "Für den Ladestand-Verlauf des Tages (die Prognose kommt von Helios Oracle)",
    },
    opts: { today: "Heute", tomorrow: "Morgen", day_after: "Übermorgen", auto: "Automatisch", de: "Deutsch", en: "English", dark: "Dunkel", light: "Hell" },
  },
  en: {
    sections: { source: "Source", display: "Display", chart: "Chart", colors: "Colours", advanced: "Advanced" },
    labels: {
      device: "Helios Oracle device (site)",
      forecast_entity: "Forecast sensor (optional, overrides the device)",
      actual_entity: "Actual PV power (total)",
      soc_entity: "Battery state of charge",
      title: "Title",
      default_day: "Start view",
      language: "Language",
      theme: "Theme",
      show_header: "Header",
      show_day_tabs: "Day tabs",
      show_stats: "Key figures",
      show_tiles: "Tiles",
      show_accuracy: "Forecast accuracy",
      chart_height: "Chart height",
      auto_range: "Sun hours only",
      show_actual: "Actual curve",
      show_planes: "Stack planes",
      show_window: "Best time window",
      show_soc: "Battery state of charge",
      show_now_line: "Now line",
      color_forecast: "Forecast",
      color_actual: "Actual",
      color_window: "Time window",
      color_soc: "State of charge",
      refresh_minutes: "Reload history every",
    },
    helpers: {
      device: "The site device of Helios Oracle – its sensors are found automatically",
      actual_entity: "Power in W or kW – for the actual curve and \"so far\"",
      soc_entity: "For today's charge history (the forecast comes from Helios Oracle)",
    },
    opts: { today: "Today", tomorrow: "Tomorrow", day_after: "Day after tomorrow", auto: "Automatic", de: "Deutsch", en: "English", dark: "Dark", light: "Light" },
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
        { name: "forecast_entity", selector: { entity: { domain: "sensor", integration: DOMAIN } } },
      ], true),
      sec("display", "mdi:view-dashboard-outline", [
        { name: "title", selector: { text: {} } },
        grid([
          { name: "default_day", selector: sel([["today", o.today], ["tomorrow", o.tomorrow], ["day_after", o.day_after]]) },
          { name: "language", selector: sel([["auto", o.auto], ["de", o.de], ["en", o.en]]) },
        ]),
        grid([
          { name: "show_header", selector: bool },
          { name: "show_day_tabs", selector: bool },
          { name: "show_stats", selector: bool },
          { name: "show_tiles", selector: bool },
          { name: "show_accuracy", selector: bool },
        ]),
      ]),
      sec("chart", "mdi:chart-areaspline", [
        { name: "chart_height", selector: { number: { min: 120, max: 450, step: 10, mode: "slider", unit_of_measurement: "px" } } },
        grid([
          { name: "auto_range", selector: bool },
          { name: "show_actual", selector: bool },
          { name: "show_planes", selector: bool },
          { name: "show_window", selector: bool },
          { name: "show_soc", selector: bool },
          { name: "show_now_line", selector: bool },
        ]),
      ]),
      sec("colors", "mdi:palette", [
        { name: "theme", selector: sel([["auto", o.auto], ["dark", o.dark], ["light", o.light]]) },
        grid(COLOR_KEYS.map((k) => ({ name: k, selector: { color_rgb: {} } }))),
      ]),
      sec("advanced", "mdi:cog", [{ name: "refresh_minutes", selector: { number: { min: 1, max: 60, step: 1, mode: "box", unit_of_measurement: "min" } } }]),
    ];
  }

  _formData() {
    const data = { ...DEFAULTS, ...this._config };
    for (const k of COLOR_KEYS) data[k] = hexToRgb(data[k]) ?? hexToRgb(DEFAULTS[k]);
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
