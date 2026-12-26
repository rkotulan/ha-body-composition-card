import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  normalized,
  history,
  lang,
  mass,
  fraction,
  unitFor,
  numeric,
  timestamp,
  chartScale,
  esc,
  fields,
} from "../src/core.js";
const read = (code) => JSON.parse(readFileSync("src/" + code + ".json"));
const t = read("en");
test("Translations and HA language selection", () => {
  assert.deepEqual(Object.keys(t).sort(), Object.keys(read("cs")).sort());
  for (const key of fields) assert.ok(t[key]);
  assert.equal(lang({}, { locale: { language: "cs-CZ" } }), "cs");
  assert.equal(lang({ language: "en" }, { language: "cs" }), "en");
  assert.equal(lang({}, { language: "fr" }), "en");
});
test("Reject invalid IDs, colors and reversed ranges", () => {
  for (const profile of [
    { color: "red;display:none" },
    { weight: "sensor.foo?x=y" },
    { age: 0 },
    { ranges: { fat: [20, 10] } },
    { ranges: { muscle: [5, 110] } },
  ])
    assert.throws(() => normalized({ profiles: [profile] }, t));
  assert.equal(normalized({ profiles: [{}] }, t).profiles[0].name, "Profile 1");
  assert.equal(esc('<"&'), "&lt;&quot;&amp;");
});
test("Mass units and percentages", () => {
  assert.equal(mass(1000, "g", "kg"), 1);
  assert.equal(mass(1, "lbs", "kg"), 0.45359237);
  assert.equal(mass(1, "st", "lb"), 14);
  assert.equal(unitFor("auto", "lb"), "lb");
  assert.equal(fraction(12, "kg", 60, "kg"), 20);
  assert.equal(fraction(34, "%", NaN, "kg"), 34);
  assert.ok(Number.isNaN(fraction(40, "kg", 30, "kg")));
  for (const s of ["unknown", "unavailable", "", null, "Infinity"])
    assert.ok(Number.isNaN(numeric(s)));
  assert.equal(numeric("7,5"), 7.5);
});
const start = Date.UTC(2026, 1, 1);
const now = start + 86400000;
const ts = (offset) => new Date(start + offset).toISOString();
const row = (id, time, state) => ({
  entity_id: id,
  last_updated: ts(time),
  state,
});
const p = { weight: "sensor.a", measured_at: "sensor.date" };
test("Independent profiles, same weight twice and repeated sync", () => {
  const data = [
    [row("sensor.b", 100, "55")],
    [row("sensor.a", 900, "70"), row("sensor.a", 20000, "unavailable")],
    [
      row("sensor.date", 1000, ts(100)),
      row("sensor.date", 8000, ts(4000)),
      row("sensor.date", 15000, ts(4000)),
      row("sensor.date", 20001, ts(18000)),
    ],
  ];
  assert.deepEqual(
    history(data, p, "kg", "kg", start, now, { t: start + 4000, v: 70 }),
    [
      { t: start + 100, v: 70 },
      { t: start + 4000, v: 70 },
    ],
  );
  assert.equal(
    history(data, { weight: "sensor.b" }, "kg", "kg", start, now).length,
    1,
  );
  assert.equal(
    history([], p, "kg", "kg", start, now, { t: now + 100000, v: 70 }).length,
    0,
  );
});
test("Timestamps and grid boundaries", () => {
  for (const value of [start, start / 1000, "20260201000000", ts(0)])
    assert.equal(timestamp(value), start);
  for (const values of [
    [72],
    [5, 68.42, 150],
    [70.11, 70.59],
    [121, 122, 123],
  ]) {
    const { low, hi } = chartScale(values.map((v) => ({ v })));
    assert.ok(values.every((v) => v >= low && v <= hi) && low < hi);
  }
});
