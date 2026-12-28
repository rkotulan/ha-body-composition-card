# Body Composition Card v0.3.0

Start with any Home Assistant weight sensor or enable optional profile discovery from [Withings Local Manager](https://github.com/rkotulan/ha-withings-local-manager). Existing manual profiles keep their settings.

- Use the visual editor or set `managed: withings` to show confirmed profiles available to the viewer. A manual profile with the same weight entity takes priority.
- Plot measurements by their original time, including multiple weigh-ins from one manager transfer. HA administrators can hide an incorrect reading from the chart and restore it from the list.
- Recover matching body metrics after sensor restarts when the manager and Recorder can identify the same reading. Excluded and reassigned readings do not inherit another person's metrics.
- Blend the panel background with the current HA theme. Both the card and the editor support English and Czech.

**Upgrade** — Install the update and reload the browser. For manual installs replace `ha-body-composition-card.js` and keep a single JavaScript module resource. The optional manager setup uses version 0.15.0 in the guide.

[Setup guide](https://github.com/rkotulan/ha-body-composition-card/tree/v0.3.0) · [Český návod](https://github.com/rkotulan/ha-body-composition-card/blob/v0.3.0/README.cs.md)

## Česky

Karta funguje se samostatnými senzory i s profily z Withings Local Manageru. Graf zachová původní časy měření. Správce HA může chybné vážení skrýt a později vrátit. Po restartu senzorů karta dohledá podrobnosti, pokud lze v Recorderu ověřit stejné vážení. Po aktualizaci obnov stránku.
