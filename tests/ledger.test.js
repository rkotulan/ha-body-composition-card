import assert from "node:assert/strict";
import test from "node:test";
import { recordedSnapshot, fetchLedger, mergeLedger, measurementLog } from "../src/ledger.js";

test("a restart restores only metrics from the displayed scale reading", () => {
  const point = { t: 1800000000000, v: 70 };
  const at = point.t / 1000;
  const wall = "2027-01-15 09:00:00";
  const ledger = { rows: [[at, 70, wall]], excluded: [] };
  const times = [
    {t: 1000, s: "unavailable", at: NaN},
    {t: 9000, s: wall, at: point.t},
    {t: 20000, s: "unknown", at: NaN},
  ];
  const weights = [{t: 8950, kg: 70}, {t: 20000, kg: NaN}];
  const fields = {
    muscle: [{t: 9001, value: 47, unit: "kg"}, {t: 20000, value: NaN}],
    heart_rate: [{t: 8100, value: 65}, {t: 9002, value: NaN}],
    water: [{t: 800, value: 34}],
    bmr: [{t: 24000, value: 1740}],
  };
  const get = () => recordedSnapshot(ledger, point, times, weights, fields);
  assert.deepEqual(get(), { muscle: fields.muscle[0] });
  weights[0].kg = 71;
  assert.equal(get(), null);
  weights[0].kg = 70;
  ledger.excluded = [at];
  assert.equal(get(), null);
  ledger.excluded = [];
  point.corrected = true;
  assert.equal(get(), null);
  point.corrected = false;
  ledger.rows.push([at + 3600, 70, wall]);
  assert.equal(get(), null);
  ledger.rows.pop();
  times[1].s = "unrelated";
  times[1].at = point.t + 1000;
  assert.equal(get(), null);
});

test("a delayed upload replaces a Recorder copy and preserves equal weights", () => {
  const at = 1800000000;
  const raw = [{ t: (at - 1) * 1000, v: 42 }, { t: at * 1000, v: 40 }];
  const saved = {
    rows: [
      [at + 8, 41, "2027-01-15 09:00:08"],
      [at, 41, "2027-01-15 09:00:00"],
    ],
    excluded: [at],
  };
  const result = mergeLedger(raw, saved);
  assert.deepEqual(result.map((p) => [p.t / 1000, p.v, p.excluded]), [
    [at - 1, 42, false], [at, 41, true], [at + 8, 41, false],
  ]);
  assert.deepEqual(mergeLedger(result, saved), result);
  assert.equal(mergeLedger(raw, null), raw);
  assert.equal(mergeLedger([], saved, (kg) => kg * 1000)[0].v, 41000);
});

test("two instants in a repeated local hour survive a wall-clock placeholder", () => {
  const wall = "2026-10-25 02:15:00";
  const at = Date.parse("2026-10-25T00:15:00Z") / 1000;
  const recorder = [{ t: Date.parse(wall.replace(" ", "T")), v: 50 }];
  const points = mergeLedger(recorder, {
    rows: [[at, 51, wall], [at + 3600, 52, wall]], excluded: [at + 3600],
  });
  assert.deepEqual(points.map((p) => [p.v, p.excluded]), [[51, false], [52, true]]);
});

test("an omitted reading stays visible and the next delta skips it", () => {
  const points = mergeLedger([10, 30, 11].map((v, i) => ({ v, t: 1000 * i })),
    { rows: [], excluded: [1] });
  const deltas = [];
  const html = measurementLog({ ledger: { editable: false } }, points, { omitted: "bad" },
    (p) => p.t, String, (delta) => deltas.push(delta), "");
  assert.deepEqual(deltas, [1]);
  assert.match(html, /bad/);
  assert.doesNotMatch(html, /data-flag/);
});

test("optional integration works alongside unlinked and older managers", async () => {
  const hass = {
    config: { components: ["withings_local_manager"] },
    callWS: async () => { throw { code: "unknown_command" }; },
  };
  assert.equal(await fetchLedger({}, "sensor.demo"), null);
  assert.equal(await fetchLedger(hass, "sensor.demo"), null);
  await assert.rejects(fetchLedger(hass, "sensor.demo", { at: 123, exclude: true }));
  hass.callWS = async () => ({});
  await assert.rejects(fetchLedger(hass, "sensor.demo"), /Invalid history/);
});
