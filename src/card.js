// SPDX-License-Identifier: MIT
const symbols = {
  heart_rate: ["heart-pulse", "#d95f77"],
  fat: ["water-percent", "#c27c22"],
  muscle: ["arm-flex-outline", "#806acd"],
  water: ["water-outline", "#268dd0"],
  bone: ["bone", "#609485"],
  visceral_fat: ["scale-bathroom", "#159c82"],
  bmr: ["fire", "#e58b39"],
  metabolic_age: ["calendar-account", "#8c70ce"],
};
function badge(key) {
  const [name, color] = symbols[key];
  return `<span class="mi" style="--m:${color}">${icon(name)}</span>`;
}
class CompositionCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement(tag + "-editor");
  }
  static getStubConfig() {
    return { profiles: [{}] };
  }
  getCardSize() {
    return 10;
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.who = 0;
    this.serial = 0;
    this.raw = [];
    this.shadowRoot.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const { person, days, entity: id, reload } = button.dataset;
      if (button.dataset.flag !== undefined)
        return markReading(this, this._hass, this.p.weight, button);
      if (button.dataset.expand) {
        this.expanded = !this.expanded;
        return this.draw();
      }
      if (person !== undefined && +person !== this.who) {
        this.who = +person;
        this.reset();
        this.update();
      } else if (days) {
        this.expanded = false;
        this.days = +days;
        this.draw();
      } else if (reload) this.refresh();
      else if (id)
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            bubbles: true,
            composed: true,
            detail: { entityId: id },
          }),
        );
    });
  }
  get p() {
    return this.config.profiles[this.who];
  }
  get t() {
    return languages[this.code];
  }
  get locale() {
    return this.code === "cs" ? "cs-CZ" : "en-US";
  }
  num(n, d = 2) {
    return Number.isFinite(n)
      ? n.toLocaleString(this.locale, {
          minimumFractionDigits: d,
          maximumFractionDigits: d,
          useGrouping: false,
        })
      : "—";
  }
  short(n) {
    return n.toLocaleString(this.locale, {
      maximumFractionDigits: 3,
      useGrouping: false,
    });
  }
  diff(n) {
    return (
      (Math.abs(n) < 0.005 ? "" : n > 0 ? "+" : "−") + this.num(Math.abs(n))
    );
  }
  date(t) {
    return new Date(t).toLocaleDateString(this.locale, {
      day: "numeric",
      month: this.code === "cs" ? "numeric" : "short",
    });
  }
  time(t) {
    return new Date(t).toLocaleTimeString(this.locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  stamp(t) {
    return (
      new Date(t).toLocaleDateString(this.locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }) +
      " · " +
      this.time(t)
    );
  }
  state(id) {
    return this._hass?.states?.[id];
  }
  reset() {
    ++this.serial;
    clearTimeout(this.timer);
    this.raw = [];
    this.ledger = null;
    this.expanded = this.flagError = false;
    this.error = false;
    this.busy = false;
    this.signature = null;
  }
  setConfig(config) {
    this.clearProfiles();
    this.original = config;
    this.code = lang(config, this._hass);
    this.config = normalized(config, this.t);
    this.who = Math.min(this.who, this.config.profiles.length - 1);
    this.days = this.config.days;
    this.reset();
    this.update();
  }
  set hass(hass) {
    if (this._hass?.user?.id !== hass?.user?.id) {
      this.reset();
      this.clearProfiles();
    }
    this._hass = hass;
    if (this.config && this.code !== lang(this.config, hass)) {
      this.code = lang(this.config, hass);
      this.config = this.members.length ? this.withProfiles(this.members) : normalized(this.original, this.t);
      this.signature = null;
    }
    this.update();
  }
  connectedCallback() {
    this.update();
  }
  disconnectedCallback() {
    this.clearProfiles();
    this.reset();
  }
  clearProfiles() {
    clearTimeout(this.profilesTimer);
    this.request = null;
    this.members = [];
    if (this.original) {
      this.config = normalized(this.original, this.t);
      this.who = Math.min(this.who, this.config.profiles.length - 1);
    }
  }
  withProfiles(members) {
    const manual = (this.original.profiles || []).filter(p => p.weight);
    const extra = members.filter(m => !manual.some(p => p.weight === m.weight));
    return normalized({...this.original, profiles:[
      ...manual, ...extra.map(m => ({...m, fromManager:true}))
    ]}, this.t);
  }
  async syncProfiles() {
    if (this.original.managed !== "withings" || this.request) return;
    const request = this.request = {};
    let members = [];
    try {
      members = await this._hass.callWS({type:"withings_local_manager/profiles"});
      this.withProfiles(members);
    } catch {
      members = [];
    }
    if (this.request !== request || !this.isConnected) return;
    this.profilesTimer = setTimeout(() => {
      this.request = null;
      this.syncProfiles();
    }, 60000);
    if (JSON.stringify(this.members) === JSON.stringify(members)) return;
    const weight = this.p.weight;
    this.members = members;
    this.config = this.withProfiles(members);
    this.who = Math.max(0, this.config.profiles.findIndex(p => p.weight === weight));
    this.reset();
    this.update();
  }
  update() {
    if (!this.isConnected || !this.config || !this._hass) return;
    this.syncProfiles();
    const p = this.p;
    const signature = String(this._hass.config?.components?.includes("withings_local_manager")) + JSON.stringify(
      [...fields.map((key) => p[key]), this.config.sync].map((id) => {
        const s = this.state(id);
        return [
          s?.state,
          s?.last_changed,
          s?.attributes?.unit_of_measurement,
          s?.attributes?.age,
        ];
      }),
    );
    if (signature === this.signature) return;
    const initial = this.signature === null;
    this.signature = signature;
    clearTimeout(this.timer);
    if (!p.weight) {
      this.draw();
      return;
    }
    if (initial) this.refresh();
    else {
      this.draw();
      this.timer = setTimeout(() => this.refresh(), 800);
    }
  }
  async refresh() {
    if (!this.isConnected || !this.p.weight) return;
    const id = ++this.serial,
      p = this.p,
      now = Date.now();
    clearTimeout(this.timer);
    this.busy = true;
    this.error = false;
    this.draw();
    const metrics = p.measured_at && this._hass.config?.components?.includes("withings_local_manager")
      ? Object.keys(symbols).map((key) => p[key]) : [];
    const ids = [...new Set([p.weight, p.measured_at, p.bmr, ...metrics].filter(Boolean))];
    const start = startOfPeriod(now, 30);
    const url =
      "history/period/" +
      new Date(start).toISOString() +
      "?filter_entity_id=" +
      ids.join(",") +
      "&end_time=" +
      encodeURIComponent(new Date(now).toISOString()) +
      (p.measured_at ? "" : "&skip_initial_state");
    const ledger = p.measured_at || p.fromManager ? fetchLedger(this._hass, p.weight).catch(() => undefined) : null;
    try {
      const raw = p.fromManager && !p.measured_at ? [] : await this._hass.callApi("GET", url);
      if (id !== this.serial) return;
      if (!Array.isArray(raw) || !raw.every(Array.isArray)) throw Error();
      this.raw = raw;
    } catch {
      if (id !== this.serial) return;
      this.error = true;
    }
    const saved = await ledger;
    if (id !== this.serial) return;
    if (saved !== undefined) this.ledger = saved;
    else this.error = true;
    this.busy = false;
    this.draw();
    scheduleHistory(this, this._hass, p.weight);
  }
  recordedDetails(point) {
    const p = this.p;
    if (!p.measured_at || !this.ledger || !point) return null;
    const seriesFor = (id) => series(this.raw, id);
    const unit = this.state(p.weight)?.attributes?.unit_of_measurement;
    return recordedSnapshot(this.ledger, point,
      seriesFor(p.measured_at).map(r => ({...r, at: timestamp(r.s)})),
      seriesFor(p.weight).map(r => ({...r, kg: mass(numeric(r.s), r.unit || unit || "kg", "kg")})),
      Object.fromEntries(Object.keys(symbols).filter(k => p[k]).map(k =>
        [k, seriesFor(p[k]).map(r => ({...r, value: numeric(r.s)}))])),
    );
  }
  metricState(key, saved) {
    const sensor = this.state(this.p[key]);
    if (!saved) return sensor;
    return {state: saved[key]?.value, attributes: {
      unit_of_measurement: saved[key]?.unit || sensor?.attributes?.unit_of_measurement,
    }};
  }
  metric(key, weight, saved) {
    const p = this.p,
      t = this.t,
      s = this.metricState(key, saved),
      n = numeric(s?.state);
    const pulse = key === "heart_rate",
      source =
        s?.attributes?.unit_of_measurement || (pulse ? "bpm" : this.unit);
    const share = fraction(n, source, weight, this.unit);
    const value = pulse || source === "%" ? n : mass(n, source, this.unit);
    const suffix = pulse ? esc(source) : source === "%" ? "%" : this.unit;
    const { note, bar } = band(this, p.ranges?.[key], share, " %");
    const [lo, hi] = p.ranges?.[key] || [];
    const boundary = share < lo ? lo : share > hi ? hi : null;
    const near = boundary !== null && Number(share.toFixed(1)) === boundary;
    const percent = near
      ? (share < lo ? "&lt; " : "&gt; ") + this.short(boundary)
      : this.num(share, 1);
    const ratio =
      source !== "%" && Number.isFinite(share) ? percent + " %" : "";
    const line =
      pulse || (!ratio && !note)
        ? ""
        : `<span class="fraction"><strong>${ratio}</strong><span>${note}</span></span>${bar}`;
    return `<button class="stat" data-entity="${p[key]}">${badge(key)}<span class="statBody"><span class="row"><span>${t[key]}</span><b>${source === "%" ? percent : this.num(value, pulse ? 0 : 2)} <small>${suffix}</small></b></span>${line}</span></button>`;
  }
  extra(key, now, saved) {
    const p = this.p,
      t = this.t,
      s = this.metricState(key, saved),
      n = numeric(s?.state),
      known = Number.isFinite(n);
    let note = "",
      bar = "",
      unit = "";
    if (key === "visceral_fat") {
      unit = esc(s?.attributes?.unit_of_measurement || t.index);
      ({ note, bar } = band(this, p.ranges?.[key], n));
    } else {
      const energy = key === "bmr",
        source = this.state(p.age_entity);
      const age = numeric(source?.attributes?.age ?? source?.state);
      const start = startOfPeriod(now, 14);
      const first = energy
        ? series(this.raw, p.bmr).find(
            (r) =>
              r.t >= start &&
              r.t <= now &&
              positive(numeric(r.s)) &&
              (!r.unit || r.unit === s?.attributes?.unit_of_measurement),
          )
        : null;
      const base = energy ? numeric(first?.s) : positive(age) ? age : p.age;
      unit = energy
        ? esc(s?.attributes?.unit_of_measurement || t.energy)
        : this.code !== "cs"
          ? t.years
          : n === 1
            ? t.year
            : n >= 2 && n <= 4
              ? t.fewYears
              : t.years;
      if (known && positive(base)) {
        const diff = n - base,
          span = Math.max(energy ? 200 : 10, Math.abs(diff));
        note =
          (energy
            ? t.since + " " + this.date(first.t)
            : t.ageLabel + " " + this.short(base)) +
          " · " +
          (diff > 0 ? "+" : "") +
          this.short(diff) +
          " " +
          (energy
            ? unit
            : this.code !== "cs"
              ? t.years
              : Math.abs(diff) === 1
                ? t.year
                : Math.abs(diff) >= 2 && Math.abs(diff) <= 4
                  ? t.fewYears
                  : t.years);
        bar = rail(
          energy ? "energy" : "age",
          50 + (50 * diff) / span,
          [50],
          [base - span, base, base + span].map((v) => this.short(v)),
        );
      }
    }
    return `<button class="metric" data-entity="${p[key]}"><span class="heading">${badge(key)}${t[key]}${icon("chevron-right")}</span><b>${this.num(n, key === "visceral_fat" ? 1 : 0)} <small>${unit}</small></b>${note ? `<span class="reference">${note}</span>${bar}` : ""}</button>`;
  }
  draw() {
    const cfg = this.config,
      p = this.p,
      t = this.t,
      now = Date.now();
    const s = this.state(p.weight),
      source = s?.attributes?.unit_of_measurement;
    const unit = (this.unit = unitFor(cfg.unit, source));
    const value = mass(numeric(s?.state), source, unit);
    const at = timestamp(
      p.measured_at ? this.state(p.measured_at)?.state : s?.last_changed,
    );
    const live =
      positive(value) && Number.isFinite(at) ? { v: value, t: at } : null;
    // The headline is independent of the selected chart period.
    const ledgerOnly = p.fromManager && !p.measured_at && this.ledger;
    const readings = mergeLedger(ledgerOnly ? [] : history(
      this.raw,
      p,
      source,
      unit,
      startOfPeriod(now, 30),
      now,
      live,
    ), this.ledger, (kg) => mass(kg, "kg", unit));
    const start = startOfPeriod(now, this.days);
    const visible = readings.filter((r) => r.t >= start);
    const points = visible.filter((r) => !r.excluded);
    // Never use a historical weight to calculate live body composition.
    const latest = readings.filter((r) => !r.excluded).at(-1);
    const matching = this.ledger?.rows.find(([epoch, , wall]) =>
      epoch * 1000 === at || timestamp(wall) === at);
    const liveAt = matching ? matching[0] * 1000 : at;
    const hideLive = ledgerOnly || this.ledger && (this.ledger.excluded.includes(liveAt / 1000) ||
      (latest && (!live || latest.t > liveAt)));
    const fallback = (hideLive || !positive(numeric(s?.state))) && latest;
    const headline = fallback ? fallback.v : hideLive ? NaN : value;
    const change = points.length > 1 ? points.at(-1).v - points[0].v : null;
    const stamp = fallback
      ? t.recorded + " · " + this.stamp(fallback.t)
      : hideLive ? t.noRecords
      : !s || s.state === "unavailable"
        ? t.missing
        : !positive(numeric(s.state))
          ? t.waiting
          : !positive(value)
            ? t.unsupported
            : !live
              ? t.missingTime
              : t.last + " · " + this.stamp(liveAt);
    const sync = timestamp(this.state(cfg.sync)?.state);
    const saved = fallback ? this.recordedDetails(fallback) : null;
    const stats = hideLive && !saved ? [] : ["heart_rate", ...parts].filter((k) => p[k]),
      cards = hideLive && !saved ? [] : extras.filter((k) => p[k]);
    const details = `<article class="details"><h2>${p.heart_rate && stats.length > 1 ? t.details : p.heart_rate ? t.heart_rate : t.composition}</h2><div class="stats">${stats.map((k) => this.metric(k, saved ? headline : value, saved)).join("")}</div></article>`;
    const log = `<article class="logs"><div class="top"><h2>${t.recent}</h2><button class="link" data-entity="${p.weight}">${t.history} ${icon("chevron-right")}</button></div>
 ${
   measurementLog(this, visible, t,
       (r) => withSeconds(this.stamp(r.t), r.t, this.ledger),
     (v) => this.num(v) + " " + unit, (v) => this.diff(v) + " " + unit,
     `<p class="stamp">${this.busy ? t.loading : this.error ? t.unavailable : t.noRecords}</p>`)
 }</article>`;
    const selected = this.shadowRoot.activeElement?.dataset;
    const scroll = this.shadowRoot.querySelector("nav")?.scrollLeft || 0;
    this.shadowRoot.innerHTML = `<style>${styles}</style><ha-card><main style="--tone:${p.color}">
 <header><div class="heading"><span class="device">${icon("scale-bathroom")}</span><div><h1>${esc(cfg.title || t.title)}</h1>
 ${Number.isFinite(sync) ? `<button class="sync" data-entity="${cfg.sync}">${t.sync} · ${this.stamp(sync)}</button>` : ""}</div></div>
 <div class="tools"><button data-reload="1" title="${t.reload}" aria-label="${t.reload}">${icon("refresh")}</button></div></header>
 <nav aria-label="${t.profiles}">${cfg.profiles.map((person, i) => `<button data-person="${i}" style="--c:${person.color}" aria-pressed="${i === this.who}" title="${esc(person.name)}"><i aria-hidden="true">${esc(Array.from(person.name)[0].toUpperCase())}</i><span>${esc(person.name)}</span></button>`).join("")}</nav>
 ${
   !p.weight
     ? `<article class="empty">${icon("scale-bathroom")}${t.configure}</article>`
     : `
 <div class="layout"><article class="graph">
 <div class="top"><h2>${t.weight}</h2><div class="period" role="group" aria-label="${t.days}">${periods.map((d) => `<button data-days="${d}" aria-pressed="${this.days === d}">${d === 1 ? t.today : d + " " + t.dayUnit}</button>`).join("")}</div></div>
 <div class="key"><button class="weight" data-entity="${p.weight}">${this.num(positive(headline) ? headline : NaN)} <small>${unit}</small></button>
 ${change === null ? "" : `<span class="pill" title="${t.delta}">${icon(Math.abs(change) < 0.005 ? "trending-neutral" : change > 0 ? "trending-up" : "trending-down")}${this.diff(change)} ${unit}</span>`}</div>
 <div class="stamp">${stamp}</div>${chart(this, points)}
 ${this.error ? `<button class="link" data-reload="1">${t.unavailable} · ${t.retry}</button>` : ""}
 </article>${stats.length ? details : log}</div>
 ${cards.length ? `<section class="metabolism" aria-label="${t.metabolism}">${cards.map((k) => this.extra(k, now, saved)).join("")}</section>` : ""}
 ${Object.keys(p.ranges || {}).some((k) => p[k]) ? `<div class="legend">${icon("information-outline")}${t.legend}</div>` : ""}
 ${stats.length ? log : ""}`
 }
 </main></ha-card>`;
    this.shadowRoot.querySelector("nav").scrollLeft = scroll;
    for (const key of ["person", "days"])
      if (selected?.[key] != null)
        this.shadowRoot
          .querySelector(`[data-${key}="${selected[key]}"]`)
          ?.focus({ preventScroll: true });
    wirePlot(this);
  }
}
