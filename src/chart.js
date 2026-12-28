// SPDX-License-Identifier: MIT
const icon = (name) =>
  `<ha-icon aria-hidden="true" icon="mdi:${name}"></ha-icon>`;
function chart(card, points) {
  const { t, unit } = card;
  if (!points.length)
    return `<div class="empty">${icon("chart-line")}${card.busy ? t.loading : card.error ? t.unavailable : t.noRecords}</div>`;
  const { min, max, step, hi, low } = chartScale(points);
  const first = points[0].t,
    last = points.at(-1).t,
    single = first === last;
  const x = (time) => (single ? 50 : ((time - first) / (last - first)) * 100);
  const y = (v) => ((hi - v) / (hi - low)) * 100;
  const plot = points.map((p) => ({ ...p, x: x(p.t), y: y(p.v) }));
  card.plot = plot;
  const path = plot.map((p) => p.x + "," + p.y).join(" ");
  const same = card.date(first) === card.date(last);
  const count = single
    ? 1
    : Math.min(
        4,
        Math.max(2, Math.floor((last - first) / (same ? 60000 : 86400000)) + 1),
      );
  const labels =
    count === 1
      ? [first]
      : Array.from(
          { length: count },
          (_, i) => first + ((last - first) * i) / (count - 1),
        );
  return `<div class="chart"><div class="plot" tabindex="0" role="group" aria-label="${t.graph}">
 ${[0, 1, 2, 3, 4].map((i) => `<div class="guide" style="top:${i * 25}%"></div><span class="tick" style="top:${i * 25}%">${card.num(hi - i * step, step === 0.25 ? 2 : step % 1 ? 1 : 0)}</span>`).join("")}
 ${
   single
     ? ""
     : `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
 <defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1"><stop stop-color="var(--tone)" stop-opacity=".24"/><stop offset="1" stop-color="var(--tone)" stop-opacity=".015"/></linearGradient></defs>
 <polygon points="0,100 ${path} 100,100" fill="url(#wash)"/>
 <polyline points="${path}" fill="none" stroke="var(--accent)" vector-effect="non-scaling-stroke" stroke-linejoin="round" stroke-linecap="round" stroke-width="2.7"/></svg>`
 }
 ${plot.map((p, i) => `<i data-index="${i}" class="dot ${i === plot.length - 1 ? "last" : ""}" style="top:${p.y}%;left:${p.x}%"></i>`).join("")}
 ${labels.map((time) => `<span class="day" style="left:${x(time)}%">${same ? card.time(time) : card.date(time)}</span>`).join("")}
 <div class="tooltip" hidden aria-live="polite"></div></div>
 <div class="row under"><span>${plot.length} ${single ? t.one : t.many}${same ? " · " + card.date(first) : ""}</span><span>${single ? t.next : `${t.range} <strong>${card.num(min)} – ${card.num(max)} ${unit}</strong>`}</span></div></div>`;
}
function wirePlot(card) {
  const plot = card.shadowRoot.querySelector(".plot");
  if (!plot) return;
  const tooltip = plot.querySelector(".tooltip"),
    a = card.plot;
  let index = a.length - 1;
  const show = (i) => {
    index = i;
    const p = a[i];
    plot.querySelector(".active")?.classList.remove("active");
    plot.querySelector('[data-index="' + i + '"]').classList.add("active");
    tooltip.hidden = false;
    tooltip.innerHTML = `<b>${card.num(p.v)} ${card.unit}</b><br>${withSeconds(card.stamp(p.t), p.t, card.ledger)}`;
    const edge = tooltip.offsetWidth / 2,
      px = (p.x * plot.clientWidth) / 100;
    tooltip.style.left =
      Math.max(edge - 32, Math.min(plot.clientWidth - edge + 15, px)) + "px";
    tooltip.style.top = p.y + "%";
  };
  const close = () => {
    tooltip.hidden = true;
    plot.querySelector(".active")?.classList.remove("active");
  };
  const track = (e) => {
    const r = plot.getBoundingClientRect(),
      at = ((e.clientX - r.left) / r.width) * 100;
    show(
      a.reduce(
        (n, p, i) => (Math.abs(at - p.x) < Math.abs(at - a[n].x) ? i : n),
        0,
      ),
    );
  };
  plot.onpointermove = track;
  plot.onpointerdown = track;
  plot.onpointerleave = (e) => {
    if (e.pointerType === "mouse") close();
  };
  plot.onfocus = () => show(index);
  plot.onblur = close;
  plot.onkeydown = (e) => {
    if (e.key === "Escape") close();
    if (["ArrowLeft", "ArrowRight"].includes(e.key)) {
      e.preventDefault();
      show(
        Math.max(
          0,
          Math.min(a.length - 1, index + (e.key === "ArrowRight" ? 1 : -1)),
        ),
      );
    }
  };
}
function rail(kind, position, marks = [], labels = []) {
  return (
    `<span aria-hidden="true" class="rail ${kind}">${marks.map((x) => `<i style="left:${x}%"></i>`).join("")}<em style="left:${Math.max(0, Math.min(100, position))}%"></em></span>` +
    (labels.length
      ? `<span class="ruler">${labels.map((v, i) => `<span style="left:${i * 50}%">${v}</span>`).join("")}</span>`
      : "")
  );
}
function band(card, range, value, suffix = "") {
  if (!range || !Number.isFinite(value)) return { note: "", bar: "" };
  const [lo, hi] = range,
    relative = (value - lo) / (hi - lo),
    t = card.t;
  return {
    note: `${relative < 0 ? t.below : relative > 1 ? t.above : t.within} · ${card.short(lo)}–${card.short(hi)}${suffix}`,
    bar: rail("band", ((1 + relative) * 100) / 3, [100 / 3, 200 / 3]),
  };
}
