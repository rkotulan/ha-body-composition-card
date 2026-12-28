// SPDX-License-Identifier: MIT
class CompositionEditor extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.index = 0;
    const root = this.shadowRoot;
    root.addEventListener("change", (event) => this.changed(event.target));
    root.addEventListener("click", (event) =>
      this.command(event.target.closest("button")),
    );
    root.addEventListener("focusin", (event) => {
      if (event.target.dataset.entity) this.suggest(event.target, true);
    });
    root.addEventListener("input", (event) => {
      if (event.target.dataset.entity) this.suggest(event.target, false);
    });
    root.addEventListener("pointerdown", (event) => {
      if (event.target.closest("[data-option]")) event.preventDefault();
    });
    root.addEventListener("focusout", (event) => {
      if (event.target.dataset.entity) this.hide();
    });
    root.addEventListener("keydown", (event) => this.key(event));
  }
  get p() {
    return this.config.profiles[this.index];
  }
  get t() {
    return languages[lang(this.config, this._hass)];
  }
  set hass(hass) {
    const old = this.t;
    this._hass = hass;
    if (this.config && old !== this.t) this.render();
  }
  setConfig(config) {
    if (this.config && JSON.stringify(this.config) === JSON.stringify(config))
      return;
    this.config = structuredClone(config);
    if (!Array.isArray(this.config.profiles) || !this.config.profiles.length)
      this.config.profiles = [{}];
    this.index = Math.min(this.index, this.config.profiles.length - 1);
    this.render();
  }
  emit(redraw = true) {
    const config = structuredClone(this.config);
    this.dispatchEvent(
      new CustomEvent("config-changed", {
        detail: { config },
        bubbles: true,
        composed: true,
      }),
    );
    if (redraw) this.render();
  }
  command(button) {
    if (!button) return;
    const d = button.dataset,
      ps = this.config.profiles;
    if (d.option) {
      this.assign(this.input, d.option);
      return;
    }
    if (d.clear) {
      this.assign(
        this.shadowRoot.querySelector(`[data-entity="${d.clear}"]`),
        "",
      );
      return;
    }
    if (d.add) {
      ps.push({});
      this.index = ps.length - 1;
    } else if (d.remove) {
      if (ps.length < 2 || !confirm(this.t.confirm)) return;
      ps.splice(this.index, 1);
      this.index = Math.min(this.index, ps.length - 1);
    } else if (d.step) {
      const pos = this.index + Number(d.step);
      if (!ps[pos]) return;
      [ps[this.index], ps[pos]] = [ps[pos], ps[this.index]];
      this.index = pos;
    } else return;
    this.emit();
  }
  hide() {
    const list = this.shadowRoot.querySelector(".suggestions:not([hidden])");
    if (list) {
      list.hidden = true;
      list.replaceChildren();
    }
    if (this.input) {
      this.input.setAttribute("aria-expanded", "false");
      this.input.removeAttribute("aria-activedescendant");
    }
    this.input = null;
  }
  suggest(input, all) {
    this.hide();
    this.input = input;
    this.highlight = -1;
    const list = input.closest(".picker").querySelector(".suggestions"),
      q = all ? "" : input.value.trim().toLowerCase();
    const found = Object.entries(this._hass?.states || {}).filter(
      ([id, s]) =>
        entity.test(id) &&
        /^(sensor|input_number|number|input_datetime|input_text|bodymiscale)\./.test(
          id,
        ) &&
        (!q ||
          (id + " " + (s.attributes?.friendly_name || ""))
            .toLowerCase()
            .includes(q)),
    );
    const key = input.dataset.entity;
    const score = (s) =>
      (key === "weight" && s.attributes?.device_class === "weight") ||
      (["measured_at", "sync"].includes(key) &&
        s.attributes?.device_class === "timestamp")
        ? 1
        : 0;
    found.sort((a, b) => score(b[1]) - score(a[1]) || a[0].localeCompare(b[0]));
    list.innerHTML =
      found
        .slice(0, 60)
        .map(
          ([id, s], i) =>
            `<button type="button" tabindex="-1" role="option" aria-selected="false" id="option-${i}" data-option="${id}"><b>${esc(s.attributes?.friendly_name || id)}</b><small>${id}</small></button>`,
        )
        .join("") || `<small>${this.t.noMatch}</small>`;
    list.hidden = false;
    input.setAttribute("aria-expanded", "true");
  }
  key(e) {
    const input = this.input;
    if (!input || e.target !== input) return;
    const options = input.closest(".picker").querySelectorAll("[data-option]");
    if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      this.hide();
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      if (options[this.highlight]) this.command(options[this.highlight]);
      else if (options.length === 1) this.command(options[0]);
      else input.blur();
      return;
    }
    if (!["ArrowUp", "ArrowDown"].includes(e.key) || !options.length) return;
    e.preventDefault();
    this.highlight = Math.max(
      0,
      Math.min(
        options.length - 1,
        this.highlight + (e.key === "ArrowDown" ? 1 : -1),
      ),
    );
    options.forEach((o, i) =>
      o.setAttribute("aria-selected", String(i === this.highlight)),
    );
    const item = options[this.highlight];
    input.setAttribute("aria-activedescendant", item.id);
    item.scrollIntoView({ block: "nearest" });
  }
  assign(input, id) {
    const key = input.dataset.entity,
      obj = key === "sync" ? this.config : this.p;
    const repeated =
      key === "weight" &&
      id &&
      this.config.profiles.some((p, i) => i !== this.index && p.weight === id);
    if (repeated || (id && !entity.test(id))) {
      input.setCustomValidity(repeated ? this.t.duplicate : this.t.invalid);
      input.reportValidity();
      return;
    }
    this.hide();
    input.setCustomValidity("");
    input.value = id;
    if (id) obj[key] = id;
    else {
      delete obj[key];
      if (obj.ranges) delete obj.ranges[key];
    }
    this.emit(false);
  }
  changed(input) {
    const d = input.dataset;
    if (d.entity) {
      this.assign(input, input.value.trim());
      return;
    }
    if (d.index) {
      this.index = Number(input.value);
      this.render();
      return;
    }
    if (d.limit) {
      const group = input.closest("fieldset"),
        pair = [...group.querySelectorAll("input")].map((i) =>
          numeric(i.value),
        );
      const valid =
        pair.every(Number.isFinite) &&
        pair[0] >= 0 &&
        pair[0] < pair[1] &&
        (d.limit === "visceral_fat" || pair[1] <= 100);
      group.querySelector("small").hidden = valid || pair.every(Number.isNaN);
      if (valid) (this.p.ranges ??= {})[d.limit] = pair;
      else if (pair.every(Number.isNaN) && this.p.ranges)
        delete this.p.ranges[d.limit];
      else return;
      this.emit(false);
      return;
    }
    const key = d.global || d.field;
    if (!key) return;
    if (!input.checkValidity()) {
      input.reportValidity();
      return;
    }
    const obj = d.global ? this.config : this.p;
    if (!input.value.trim()) delete obj[key];
    else
      obj[key] =
        key === "age" || key === "days"
          ? Number(input.value)
          : input.value.trim();
    if (key === "name")
      this.shadowRoot.querySelector(
        "[data-index]",
      ).selectedOptions[0].textContent =
        this.p.name || this.t.profile + " " + (this.index + 1);
    this.emit(key === "language");
  }
  picker(key) {
    const t = this.t,
      id = (key === "sync" ? this.config : this.p)[key] || "";
    return `<div class="picker"><label for="field-${key}">${t[key]} ${key === "weight" ? `<small>· ${t.required}</small>` : ""}</label>
 <div class="input"><input id="field-${key}" data-entity="${key}" value="${esc(id)}" placeholder="${t.entity}" role="combobox" autocomplete="off" spellcheck="false" aria-expanded="false" aria-autocomplete="list" aria-controls="list-${key}"><button type="button" data-clear="${key}" aria-label="${t.clear} · ${t[key]}">×</button></div>
 <div class="suggestions" id="list-${key}" role="listbox" hidden></div></div>`;
  }
  render() {
    const t = this.t,
      p = this.p,
      c = this.config,
      i = this.index;
    const option = (value, label, selected) =>
      `<option value="${value}" ${selected ? "selected" : ""}>${esc(label)}</option>`;
    const select = (key, values, selected) =>
      `<label>${t[key]}<select data-global="${key}">${values.map(([k, v]) => option(k, v, k === selected)).join("")}</select></label>`;
    const open = new Set(
      [...this.shadowRoot.querySelectorAll("details[open]")].map((d) => d.id),
    );
    this.shadowRoot.innerHTML = `<style>${editorStyles}</style>
 <details id="settings"><summary>${t.setup}</summary>
 <label>${t.caption}<input data-global="title" value="${esc(c.title)}" placeholder="${t.title}"></label>
 <div class="row">${select(
   "language",
   [
     ["auto", t.auto],
     ["cs", "Čeština"],
     ["en", "English"],
   ],
   c.language || "auto",
 )}${select(
   "unit",
   [
     ["auto", t.auto],
     ["kg", "kg"],
     ["lb", "lb"],
   ],
   c.unit || "auto",
 )}</div>
 ${select(
   "days",
   periods.map((d) => [d, d === 1 ? t.today : d + " " + t.dayUnit]),
   c.days || 7,
   )}${select("managed", [["", t.manualOnly], ["withings", t.automatic]], c.managed || "")}${this.picker("sync")}</details>
 <div class="row"><label>${t.profiles}<select aria-label="${t.choose}" data-index="1">${c.profiles.map((x, j) => option(j, x.name || t.profile + " " + (j + 1), j === i)).join("")}</select></label><button type="button" class="add" data-add="1">＋ ${t.add}</button></div>
 <div class="row"><label>${t.name}<input data-field="name" value="${esc(p.name)}" placeholder="${t.profile} ${i + 1}"></label><label class="color">${t.color}<input data-field="color" type="color" value="${color.test(p.color) ? p.color : palette[i % palette.length]}"></label></div>
 <p>${t.sourceHelp}</p>${this.picker("weight")}${this.picker("measured_at")}
 <details id="metrics"><summary>${t.optional}</summary><p>${t.metricHelp}</p>
 ${fields
   .slice(2)
   .map((key) => this.picker(key))
   .join("")}
 <label>${t.age}<input type="number" min="1" max="120" data-field="age" value="${esc(p.age)}"></label><p>${t.ageHelp}</p></details>
 <details id="ranges"><summary>${t.bands}</summary><p>${t.bandHelp}</p>
 ${[...parts, "visceral_fat"].map((key) => `<fieldset><legend>${t[key]} ${key === "visceral_fat" ? "" : "%"}</legend><div class="row">${[t.lower, t.upper].map((label, j) => `<label>${label}<input type="number" step="any" min="0" data-limit="${key}" value="${esc(p.ranges?.[key]?.[j])}"></label>`).join("")}</div><small role="alert" hidden>${t.invalidRange}</small></fieldset>`).join("")}</details>
 ${c.profiles.length > 1 ? `<div class="row"><button type="button" aria-label="${t.earlier}" data-step="-1" ${i === 0 ? "disabled" : ""}>←</button><button type="button" aria-label="${t.later}" data-step="1" ${i === c.profiles.length - 1 ? "disabled" : ""}>→</button><button type="button" data-remove="1">${t.remove}</button></div>` : ""}`;
    for (const id of open) this.shadowRoot.getElementById(id).open = true;
  }
}
customElements.define(tag + "-editor", CompositionEditor);
customElements.define(tag, CompositionCard);
(window.customCards ??= []).push({
  type: tag,
  name: "Body Composition Card",
  description:
    lang(null, null) === "cs"
      ? "Hmotnost, složení těla a historie více osob."
      : "Weight, body composition and trends for multiple profiles.",
  preview: false,
  documentationURL: "https://github.com/rkotulan/ha-body-composition-card",
});
