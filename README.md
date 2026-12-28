# Body Composition Card

[Český návod](README.cs.md) · [Full YAML example](docs/example.yaml) · [Release notes](CHANGELOG.md) · [MIT](LICENSE)

A Home Assistant dashboard card for weight history and body composition. Start with one weight sensor. Add more people and readings as needed. The visual editor works in English and Czech.

![Body Composition Card showing fictional readings for four profiles](docs/overview.png)

<!-- ha-marketplace:exclude-start -->
## Install with Marketplace

[![Open Body Composition Card in Home Assistant](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=rkotulan&repository=ha-body-composition-card&category=plugin)

1. In Home Assistant 2026.11 or later, open **Settings → Marketplace → ⋮ → Custom repositories → Add from link**. Adding a custom repository requires an administrator and a GitHub connection.
2. Paste `https://github.com/rkotulan/ha-body-composition-card`, select **Add** and open **Body Composition Card**.
3. Select **Install** and reload the page when prompted. Marketplace registers the dashboard resource automatically.
4. Edit a dashboard, add **Body Composition Card** and choose a weight sensor for each profile.

### Older installations with HACS

1. Open HACS in Home Assistant and choose **Custom repositories** from the menu.
2. Add `https://github.com/rkotulan/ha-body-composition-card` as a **Dashboard** repository.
3. Find **Body Composition Card**, download it and refresh the browser.
4. Edit a dashboard, add **Body Composition Card** and select a weight sensor. A wide section or a panel view gives the chart more room.

See the [HACS custom repository guide](https://www.hacs.xyz/docs/faq/custom_repositories/). If the card is missing, check your dashboard resources for the JavaScript module `/hacsfiles/ha-body-composition-card/ha-body-composition-card.js`. Register it once.

For manual installation, download [ha-body-composition-card.js](https://github.com/rkotulan/ha-body-composition-card/releases/latest/download/ha-body-composition-card.js) to `/config/www/`. Register `/local/ha-body-composition-card.js` as a JavaScript module and reload the dashboard.

<!-- ha-marketplace:exclude-end -->

## Visual editor

Select a profile, enter its display name and choose a color. Search by entity ID or friendly name. Use **Add profile** to add another person. The arrows reorder profiles. **Optional sensors** controls which panels appear. **Card settings** contains the language, title, display unit, default chart period and optional sync time.

<p><img src="docs/editor.png" alt="Profile editor and sensor selection" width="340"> <img src="docs/mobile-cs.png" alt="Narrow layout in Czech, dark theme" width="270"></p>

## Withings Local Manager profiles

Card 0.3.0 supports confirmed profiles from [Withings Local Manager](https://github.com/rkotulan/ha-withings-local-manager) 0.8.0 or later. Use manager 0.15.0 for a new installation. Select **Withings Local profiles → Include confirmed profiles** in the editor or paste this into a manual card.

```yaml
type: custom:body-composition-card
managed: withings
language: auto
days: 7
```

Every minute the card refreshes the list using the viewer's HA permissions. A manual profile with the same weight entity takes priority. Older weight-only bindings use the manager's measurement timestamps. Add other sensor links manually for those profiles.

## Minimal YAML

```yaml
type: custom:body-composition-card
profiles:
  - name: Alex
    weight: sensor.alex_weight
  - name: Sam
    weight: sensor.sam_weight
```

Replace the example IDs with your own. The card reads existing Home Assistant entities. Your scale integration must provide an independent weight sensor for each profile. The card does not pair devices, create users on a scale or assign shared measurements to people.

| Card option | Meaning |
| --- | --- |
| `title` | Optional heading. Defaults to the translated card title. |
| `language` | `auto` follows HA. Use `cs` or `en` to override. Other languages fall back to English. |
| `unit` | `auto`, `kg` or `lb`. Auto displays lb for lb, lbs and st inputs and kg for kg and g inputs. |
| `days` | 1 (today), 7 (default), 14 or 30 calendar days. |
| `sync` | Optional timestamp entity for the last scale sync. |
| `profiles` | Ordered list. Only `weight` is required per person. |

| Profile option | Expected value |
| --- | --- |
| `name`, `color` | Display name and six-digit hex color such as `"#008a82"`. |
| `weight` | Numeric mass entity. Include the sensor's unit for accurate conversion. |
| `measured_at` | Optional measurement timestamp entity for delayed syncs and repeat readings of identical weight. |
| `heart_rate` | Numeric pulse entity. |
| `fat`, `muscle`, `water`, `bone` | Mass or percentage entities. Use a % unit for ratios. The card computes percentages for mass readings from the current weight. |
| `visceral_fat`, `bmr`, `metabolic_age` | Optional index, daily energy and age entities. BMR is compared with the first available value in the last 14 days. |
| `age_entity`, `age` | Optional actual age in years. A numeric age attribute or state takes priority over a fixed whole number. |
| `ranges` | Optional pairs of lower and upper limits for each composition metric in percent and for visceral fat in the sensor's own units. |

## Reading the chart

If the sensor has no current weight, the headline shows the most recent valid reading from up to 30 days of history, labeled with its original time. Changing the chart period leaves that headline in place. Historical weight is never used to calculate current percentages.

Point at the chart, touch it, or focus it and use the arrow keys. The change badge compares the first and last readings in the selected period. Click a metric to open its HA details. The latest five readings include the difference from the preceding point.

The card requests up to 30 days of history for the selected person's weight, measurement time and BMR from HA. With a time sensor and the manager installed, the request also includes linked metrics. The available history depends on Recorder retention. Without a time entity each recorded weight change is a point. With one, keep both sensors updated together. The card pairs them by arrival time and collapses repeated device timestamps. Delayed or missing sensor updates can produce incorrect pairings. A sensor publishing only its latest value cannot recover earlier samples from a batch.

Use ISO timestamps with an offset for best results. The card also accepts local timestamps, Unix seconds or milliseconds, and compact UTC timestamps such as `20260319082000`. Local dates use the browser's time zone.

Green indicates the personal ranges you set. No thresholds are included by default. Example ranges and screenshots are fictional. Use the same definitions and units as your device. The card displays current sensor values, so choose sensors updated together for the same person.

## Optional Withings history

The card merges Recorder and manager readings by original time, including multiple measurements in one upload. For manual profiles, configure the mapped weight entity and corresponding `measured_at` sensor. Setups without the manager use Recorder alone.

When the current weight is unavailable after a restart, the card can also recover body metrics. It needs a manager record, matching time and weight in Recorder, and recorded metric states. Ambiguous, reassigned or excluded readings cannot supply a historical snapshot. Include the timestamp and metric sensors in Recorder if you want this feature.

Administrators can select **Mark as incorrect** in the list and later **Restore to chart**. An incorrect reading stays visible in the list. The chart, weight changes and headline use the remaining readings. If the latest reading is excluded, its body composition is hidden. Use **Show all weigh-ins** to reach earlier rows in the selected period. The manager stores flags in HA for all viewers, even if an older point originally came from Recorder. No sensor, Recorder row or scale setting is changed.

## Privacy and development

The card uses only the current HA session. With a linked manager, marking or restoring a reading saves an exclusion flag in HA. Everyone who can view the dashboard and its entities may be able to see all configured profiles. Use entity permissions to restrict access and synthetic data when reporting issues.

With Node.js 22 or later, run `npm run build` and `npm test`. The distributable is a single JavaScript file with no runtime package dependencies. For the browser test, install Python Playwright and Chromium, then run `python tests/smoke.py` and `python tests/history_smoke.py`. The test uses simulated HA states.

Use `develop` for ongoing work and open a pull request into `main` when ready. **Checks** runs tests and verifies the packages on pushes to either branch and on pull requests targeting them.

After a successful push to `main` (including a merge) or a matching version tag, the workflow uploads `body-composition-card-<commit>` with the verified `ha-body-composition-card.js` and `SHA256SUMS.txt`. Run `node package.mjs <new-directory>` to reproduce the files from the current commit. For a release, attach the JavaScript file from the matching `v` tag artifact under its original name. Publication is a separate step.

The source is [MIT licensed](LICENSE). The screenshots show [Material Design Icons by Pictogrammers](docs/MDI-LICENSE.txt). Home Assistant supplies the icons at runtime.
