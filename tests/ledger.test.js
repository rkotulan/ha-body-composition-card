import assert from "node:assert/strict";
import test from "node:test";
import { fetchLedger, mergeLedger, measurementLog } from "../src/ledger.js";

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
