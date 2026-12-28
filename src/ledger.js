// SPDX-License-Identifier: MIT
// Use the measured UTC second for identity. Pair local, offset-free Recorder
// timestamps with the corresponding wall clock returned by the HA instance.
export function mergeLedger(records, ledger, convert = (v) => v) {
  if (!ledger) return records;
  const excluded = new Set(ledger.excluded);
  const points = new Map(records.map((row) => [row.t, row]));
  for (const [, , local] of ledger.rows) {
    points.delete(Date.parse(local.replace(" ", "T")));
  }
  for (const [at, kg] of ledger.rows) {
    const t = at * 1000;
    points.set(t, { t, v: convert(kg) });
  }
  return [...points.values()]
    .map((row) => ({ ...row, excluded: excluded.has(row.t / 1000) }))
    .sort((a, b) => a.t - b.t);
}

// Match a complete Recorder state to the selected scale reading, even after
// a reboot clears live sensors. HA only records changes, so an unchanged
// field can predate the clock update. An unknown state ends its validity.
export function recordedSnapshot(ledger, point, times, weights, fields) {
  if (!point || point.excluded || point.corrected || !ledger) return null;
  const at = point.t / 1000;
  if (ledger.excluded.includes(at) || ledger.moved?.includes(at)) return null;
  const source = ledger.rows.find(([epoch]) => epoch === at);
  if (!source) return null;
  const clock = times.findLast((row) => row.s === source[2] || row.at === point.t);
  if (!clock) return null;
  if (clock.s === source[2] && ledger.rows.some(([other, , wall]) =>
    other !== at && wall === source[2])) return null;
  // Do not mix two closely spaced transfers or cross a restart boundary.
  const next = times.find((row) => row.t > clock.t);
  if (next && next.t <= clock.t + 1800 && Number.isFinite(next.at)) return null;
  const reset = times.findLast((row) => row.t < clock.t && !Number.isFinite(row.at));
  const end = Math.min(clock.t + 1800, next ? next.t - 1 : Infinity);
  const last = (rows) => rows.findLast((row) => (!reset || row.t > reset.t) && row.t <= end);
  const kg = last(weights)?.kg;
  if (!Number.isFinite(kg) || Math.abs(kg - source[1]) > 0.0051) return null;
  const result = {};
  for (const [key, rows] of Object.entries(fields)) {
    const row = last(rows);
    if (row && Number.isFinite(row.value)) result[key] = row;
  }
  return Object.keys(result).length ? result : null;
}

export async function fetchLedger(hass, entity, edit = {}) {
  if (!hass.callWS || !hass.config?.components?.includes("withings_local_manager"))
    return null;
  let result;
  try {
    result = await hass.callWS({
      type: "withings_local_manager/history", entity_id: entity, ...edit,
    });
  } catch (error) {
    // Older versions of the optional manager have no history endpoint.
    if (error?.code === "unknown_command" && !("at" in edit)) return null;
    throw error;
  }
  if (!result) return null;
  if (!Array.isArray(result.rows) || !Array.isArray(result.excluded))
    throw new Error("Invalid history");
  return result;
}

// Check for late arrivals and edits from another dashboard without querying
// the entire Recorder period or replacing focused controls every 30 seconds.
export function scheduleHistory(card, hass, entity, until = Date.now() + 900000) {
  clearTimeout(card.timer);
  const serial = card.serial;
  const poll = card.ledger && !card.error && Date.now() + 30000 < until;
  card.timer = setTimeout(async () => {
    if (serial !== card.serial || !card.isConnected) return;
    if (!poll) return card.refresh();
    try {
      const saved = await fetchLedger(hass, entity);
      if (serial !== card.serial) return;
      if (JSON.stringify(saved) !== JSON.stringify(card.ledger)) {
        card.ledger = saved;
        card.draw();
      }
    } catch {
      if (serial !== card.serial) return;
      card.error = true;
      card.draw();
    }
    scheduleHistory(card, hass, entity, until);
  }, poll || card.error ? 30000 : Math.max(0, until - Date.now()));
}

export function withSeconds(text, at, ledger) {
  return ledger ? text + ":" + String(new Date(at).getSeconds()).padStart(2, "0") : text;
}

export async function markReading(card, hass, entity, button) {
  if (!card.ledger?.editable || card.savingFlag) return;
  const at = Number(button.dataset.flag);
  const exclude = button.getAttribute("aria-pressed") !== "true";
  if (!Number.isSafeInteger(at)) return;
  const serial = ++card.serial;
  clearTimeout(card.timer);
  card.savingFlag = true;
  button.disabled = true;
  try {
    const next = await fetchLedger(hass, entity, { at, exclude });
    if (!next || next.excluded.includes(at) !== exclude) throw new Error();
    if (serial === card.serial) {
      card.ledger = next;
      card.flagError = false;
    }
  } catch {
    if (serial === card.serial) card.flagError = true;
  } finally {
    card.savingFlag = false;
    if (serial === card.serial) {
      card.busy = false;
      card.draw();
      scheduleHistory(card, hass, entity);
    }
  }
}

export function measurementLog(card, rows, labels, stamp, weight, delta, empty) {
  let previous;
  const list = rows.map((row) => {
    const diff = previous && !row.excluded ? delta(row.v - previous.v) : "—";
    if (!row.excluded) previous = row;
    return { row, diff };
  });
  const count = card.expanded ? list.length : 5;
  const html = list.slice(-count).reverse().map(({row, diff}) => {
    const at = row.t / 1000;
    const text = stamp(row);
    const label = row.excluded ? labels.restorePoint : labels.excludePoint;
    const control = card.ledger?.editable && Number.isSafeInteger(at) && !card.ledger.moved?.includes(at)
      ? `<button class="flag" data-flag="${at}" aria-pressed="${!!row.excluded}" aria-label="${label} · ${text}">${label}</button>`
      : "";
    return `<div class="log${row.excluded ? " omitted" : ""}"><time>${text}${row.excluded ? `<small>${labels.omitted}</small>` : ""}</time><b>${weight(row.v)}</b><span>${diff}</span>${control}</div>`;
  }).join("");
  return (card.flagError ? `<p role="alert">${labels.flagError}</p>` : "") +
    (html || empty) +
    (list.length > 5 && card.ledger ? `<button class="link" data-expand="1" aria-expanded="${!!card.expanded}">${card.expanded ? labels.less : labels.allPoints + " (" + list.length + ")"}</button>` : "");
}
