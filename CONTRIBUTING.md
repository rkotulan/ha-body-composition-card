# Development and releases · Body Composition Card

[Česky](CONTRIBUTING.cs.md) · [User guide](README.md) · [CI workflow](.github/workflows/checks.yml)

**Merging into `main` runs the checks and prepares downloadable packages.** A maintainer creates the tag and publishes the GitHub Release manually.

## From change to release

1. Start a short-lived branch such as `feature/change-name` from the latest `develop`. Open a pull request into `develop`. Describe the change and how you tested it. Use fictional data. Keep personal measurements, credentials and private backups out of the repository.
2. When preparing a release, update the version and [changelog](CHANGELOG.md) on `develop`. Open a pull request from `develop` into `main` and review the full diff against the public branch.
3. Merge after the checks pass. In **Actions → Checks**, wait for the run on the new `main` commit. Record its SHA for the tag.

## When CI runs

| GitHub event | Checks and package verification | Downloadable packages |
| --- | --- | --- |
| Push to `feature/*` without an open pull request | No | No |
| Open or update a pull request targeting `develop` or `main` | Yes | No |
| Push to `develop` | Yes | No |
| Push to `main`, including a merge | Yes | On success |
| Push a `v*` tag | Yes, including a version check | On success |

The `package` job waits for `card`, `hacs`. It builds the packages from the checked commit and verifies SHA-256 checksums. If a check fails, fix the cause on `develop` before proceeding. A local merge alone does not trigger GitHub Actions.

We recommend protecting `main` in GitHub settings by requiring pull requests and passing checks, including `package`. The workflow alone does not block direct pushes.

## Prepare a version

1. Set the version in [package.json](package.json). Keep the filename consistent with [hacs.json](hacs.json).
2. Run `npm run build` and `npm test`. Include the updated [distribution file](dist/ha-body-composition-card.js) in the same commit. CI rebuilds the card and compares the output with Git.
3. With Playwright and Chromium installed, run `python tests/smoke.py` and `python tests/history_smoke.py`. Check both a manual profile and `managed: withings`.

To reproduce the packages locally, run `node package.mjs packages` from the repository root. The script reads committed files from `HEAD`. The destination directory `packages` must not already exist.

## Publish on GitHub

- [ ] Create a `vX.Y.Z` tag on the verified `main` commit and push only that tag. For example, version `0.3.0` uses `v0.3.0`. A version mismatch fails the `package` job.
- [ ] In **Actions → Checks**, select the tag run and check its commit SHA. After it passes, download `body-composition-card-<SHA>` and extract the outer artifact.
- [ ] In the extracted directory run `sha256sum --check SHA256SUMS.txt`. In PowerShell, compare `Get-FileHash -Algorithm SHA256 -Path *.js` with the corresponding entry in `SHA256SUMS.txt`.
- [ ] In **Releases**, draft a release for the existing tag. Use the changelog entry for this version and attach `ha-body-composition-card.js` and `SHA256SUMS.txt`. Keep the JavaScript filename unchanged so HACS can find it.
- [ ] Publish and verify both a fresh installation and an upgrade through Marketplace or HACS. Reload the dashboard and check the card, chart and visual editor.
