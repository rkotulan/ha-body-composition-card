// Artificial HA states for browser tests and documentation.
const now = Date.now(),
  minute = 60000,
  day = 86400000;
const iso = (t) => new Date(t).toISOString();
const states = {},
  data = [];
const add = (id, v, unit, when = now - minute, extra = {}) => {
  const state = {
    entity_id: "sensor." + id,
    state: String(v),
    last_changed: iso(when),
    last_updated: iso(when),
    attributes: {
      friendly_name: id.replaceAll("_", " "),
      unit_of_measurement: unit,
      ...extra,
    },
  };
  states[state.entity_id] = state;
  return state;
};
const weights = [
  74.25, 74.18, 74.21, 74.08, 74.15, 73.94, 73.96, 73.89, 74.03, 73.78, 73.84,
  73.62, 73.67, 73.55,
];
const dates = weights.map(
  (_, i) => now - (weights.length - 1 - i) * day - 600000,
);
data.push(
  weights.map((v, i) =>
    add("alex_weight", v, "kg", dates[i], {
      device_class: "weight",
      friendly_name: "Morning scale",
    }),
  ),
);
data.push(
  dates.map((ts, i) => add("alex_time", iso(ts - minute), "", ts + 500)),
);
data.push([
  add("alex_bmr", 1690, "kcal/day", dates[0]),
  add("alex_bmr", 1712, "kcal/day", dates.at(-1)),
]);
add("alex_fat", 20.4, "%");
add("alex_muscle", 52.81, "kg");
add("alex_water", 40.42, "kg");
add("alex_bone", 2.84, "kg");
add("alex_pulse", 67, "bpm");
add("alex_visceral", 4.2);
add("alex_age", 34);
add("alex_metabolic", 32);
add("sync", iso(now - 590000));
add("sam_weight", 157.2, "lb");
add("kim_weight", 61.48, "kg");
add("lee_weight", 64.6, "kg");
const device = {
  language: "en",
  states,
  async callApi(method, url) {
    window.lastRequest = url;
    return data;
  },
};
const sample = {
  type: "custom:body-composition-card",
  days: 14,
  sync: "sensor.sync",
  profiles: [
    {
      name: "Alex",
      weight: "sensor.alex_weight",
      measured_at: "sensor.alex_time",
      fat: "sensor.alex_fat",
      muscle: "sensor.alex_muscle",
      water: "sensor.alex_water",
      bone: "sensor.alex_bone",
      heart_rate: "sensor.alex_pulse",
      visceral_fat: "sensor.alex_visceral",
      bmr: "sensor.alex_bmr",
      metabolic_age: "sensor.alex_metabolic",
      age_entity: "sensor.alex_age",
      ranges: {
        fat: [16, 24],
        muscle: [66, 76],
        water: [50, 65],
        bone: [3, 5],
        visceral_fat: [0, 6],
      },
    },
    { name: "Sam", weight: "sensor.sam_weight" },
    { name: "Kim", weight: "sensor.kim_weight" },
    { name: "Lee", weight: "sensor.lee_weight" },
  ],
};
const card = document.createElement("body-composition-card");
card.setConfig(sample);
card.hass = device;
document.body.appendChild(card);
card.addEventListener(
  "hass-more-info",
  (e) => (window.opened = e.detail.entityId),
);
window.demo = { device, card, sample };
