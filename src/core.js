// SPDX-License-Identifier: MIT
export const palette = [
  "#008a82",
  "#9254bd",
  "#397ac5",
  "#c46d30",
  "#508d57",
  "#cd5477",
];
export const parts = ["fat", "muscle", "water", "bone"];
export const extras = ["visceral_fat", "bmr", "metabolic_age"];
export const fields = [
  "weight",
  "measured_at",
  "heart_rate",
  ...parts,
  ...extras,
  "age_entity",
];
export const entity = /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/;
export const color = /^#[\da-f]{6}$/i;
export const periods = [1, 7, 14, 30];
export function lang(config, hass) {
  const code = config?.language;
  return code === "en" || code === "cs"
    ? code
    : /^cs\b/i.test(
          hass?.locale?.language ||
            hass?.language ||
            globalThis.navigator?.language,
        )
      ? "cs"
      : "en";
}
export const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
export function normalized(config, t) {
  if (!config || (config.profiles != null && !Array.isArray(config.profiles)))
    throw Error(t.invalid);
  const profiles = (config.profiles?.length ? config.profiles : [{}]).map(
    (p, i) => {
      if (!p || typeof p !== "object" || Array.isArray(p))
        throw Error(t.invalid);
      for (const key of fields)
        if (p[key] && (typeof p[key] !== "string" || !entity.test(p[key])))
          throw Error(t.invalid + " · " + t[key]);
      if (p.color && !color.test(p.color))
        throw Error(t.invalid + " · " + t.color);
      if (
        p.age != null &&
        (!Number.isInteger(p.age) || p.age < 1 || p.age > 120)
      )
        throw Error(t.invalid + " · " + t.age);
      for (const [key, pair] of Object.entries(p.ranges ?? {})) {
        if (
          ![...parts, "visceral_fat"].includes(key) ||
          !Array.isArray(pair) ||
          pair.length !== 2 ||
          !pair.every(Number.isFinite) ||
          pair[0] < 0 ||
          pair[1] <= pair[0] ||
          (key !== "visceral_fat" && pair[1] > 100)
        )
          throw Error(t.invalidRange);
      }
      return {
        ...p,
        color: p.color || palette[i % palette.length],
        name: String(p.name || "").trim() || t.profile + " " + (i + 1),
      };
    },
  );
  const weights = profiles.map((p) => p.weight).filter(Boolean);
  if (new Set(weights).size !== weights.length) throw Error(t.duplicate);
  if (
    config.sync &&
    (typeof config.sync !== "string" || !entity.test(config.sync))
  )
    throw Error(t.invalid + " · " + t.sync);
  if (config.unit && !["auto", "kg", "lb"].includes(config.unit))
    throw Error(t.invalid + " · " + t.unit);
  return {
    ...config,
    profiles,
    days: periods.includes(config.days) ? config.days : 7,
  };
}
export function numeric(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (typeof value !== "string" || !value.trim()) return NaN;
  const n = Number(value.trim().replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}
export function timestamp(s) {
  const v = String(s ?? "").trim();
  if (/^\d{10}$/.test(v)) return Number(v) * 1000;
  if (/^\d{13}$/.test(v)) return Number(v);
  const compact = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(v);
  if (compact)
    return Date.parse(
      compact.slice(1, 4).join("-") + "T" + compact.slice(4).join(":") + "Z",
    );
  if (!/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d/.test(v)) return NaN;
  return Date.parse(v.replace(" ", "T"));
}
export const positive = (n) => Number.isFinite(n) && n > 0;
const factors = new Map([
  ["kg", 1],
  ["g", 0.001],
  ["lb", 0.45359237],
  ["lbs", 0.45359237],
  ["st", 6.35029318],
]);
export function mass(n, source, target) {
  const result =
    (n * factors.get(String(source || target).toLowerCase())) /
    factors.get(target);
  return Number.isFinite(result) ? result : NaN;
}
export const unitFor = (setting, source) =>
  setting === "kg" || setting === "lb"
    ? setting
    : /^(lbs?|st)$/i.test(source)
      ? "lb"
      : "kg";
export function fraction(n, unit, weight, target) {
  if (!Number.isFinite(n) || n < 0) return NaN;
  const ratio =
    unit === "%"
      ? n
      : positive(weight)
        ? (100 * mass(n, unit, target)) / weight
        : NaN;
  return ratio >= 0 && ratio <= 100 ? ratio : NaN;
}
export function startOfPeriod(now, days) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1 - days);
  return date.getTime();
}
export function series(raw, id, changesOnly = false) {
  if (!id) return [];
  const rows = raw.find((list) => list?.[0]?.entity_id === id) || [];
  return rows
    .map((r) => ({
      t: timestamp(
        (changesOnly && r.last_changed) || r.last_updated || r.last_changed,
      ),
      s: r.state,
      unit: r.attributes?.unit_of_measurement,
    }))
    .filter((p) => Number.isFinite(p.t))
    .sort((a, b) => a.t - b.t);
}
// Pair at reception, then draw the timestamp recorded by the device.
// A repeat download with the same timestamp must not add another point.
export function history(raw, p, source, target, start, now, live) {
  const rows = series(raw, p.weight, !p.measured_at),
    points = new Map();
  function add(t, v) {
    if (t >= start && t <= now + 60000 && positive(v)) points.set(t, { t, v });
  }
  function value(row) {
    return mass(numeric(row?.s), row?.unit || source, target);
  }
  if (p.measured_at) {
    let i = 0,
      previous;
    for (const row of series(raw, p.measured_at)) {
      const t = timestamp(row.s);
      while (i < rows.length && rows[i].t <= row.t + 1800) previous = rows[i++];
      if (!points.has(t)) add(t, value(previous));
    }
  } else {
    for (const row of rows) add(row.t, value(row));
  }
  if (live) add(live.t, live.v);
  return [...points.values()].sort((a, b) => a.t - b.t);
}
export function chartScale(points) {
  let min = Infinity,
    max = -Infinity;
  for (const { v } of points) {
    min = Math.min(v, min);
    max = Math.max(v, max);
  }
  const step =
    [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 50, 100].find(
      (x) => x >= (max - min) / 3,
    ) || Math.ceil((max - min) / 3);
  const low = Math.round(((max + min) / 2 - 2 * step) / step) * step;
  return { min, max, step, low, hi: low + step * 4 };
}
