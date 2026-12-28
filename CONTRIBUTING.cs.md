# Vývoj a vydávání verzí · Body Composition Card

[English](CONTRIBUTING.md) · [Český návod](README.cs.md) · [Konfigurace CI](.github/workflows/checks.yml)

**Sloučení do `main` spustí kontroly a připraví balíčky ke stažení.** Tag i veřejné vydání na GitHubu vytváří správce projektu ručně.

## Od změny k vydání

1. Pro novou změnu založ krátkodobou větev z aktuálního `develop`, například `feature/nazev-zmeny`. Otevři pull request do `develop`. V popisu uveď, co se změnilo a jak jsi to ověřil. Používej smyšlené údaje. Vynech osobní měření, přístupové údaje a soukromé zálohy.
2. Až budou změny připravené k vydání, aktualizuj verzi a [přehled změn](CHANGELOG.md) v `develop`. Otevři pull request z `develop` do `main` a zkontroluj celý rozdíl proti veřejné větvi.
3. Po úspěšných kontrolách změny sluč. V **Actions → Checks** počkej na výsledek pro nový commit v `main`. Poznamenej si jeho SHA pro vytvoření tagu.

## Kdy běží CI

| Událost na GitHubu | Kontroly a ověření balíčků | Balíčky ke stažení |
| --- | --- | --- |
| Samotný push do `feature/*` bez otevřeného pull requestu | Ne | Ne |
| Otevření nebo aktualizace pull requestu do `develop` či `main` | Ano | Ne |
| Push do `develop` | Ano | Ne |
| Push do `main` včetně sloučení | Ano | Po úspěchu |
| Push tagu `v*` | Ano, včetně ověření verze | Po úspěchu |

Úloha `package` čeká na `card`, `hacs`. Potom sestaví balíčky z kontrolovaného commitu a ověří jejich SHA-256. Při chybě nejdřív oprav příčinu v `develop`. Sloučení pouze v místním Gitu nespustí GitHub Actions.

Pro `main` doporučujeme v nastavení GitHubu vyžadovat pull request a úspěšné kontroly včetně `package`. Samotný workflow přímému pushi nezabrání.

## Příprava verze

1. Nastav verzi v [package.json](package.json). Název souboru musí odpovídat [hacs.json](hacs.json).
2. Spusť `npm run build` a `npm test`. Do stejného commitu zahrň i aktualizovaný [soubor v dist](dist/ha-body-composition-card.js). CI kartu sestaví znovu a porovná výsledek s Gitem.
3. S nainstalovaným Playwrightem a Chromiem spusť `python tests/smoke.py` a `python tests/history_smoke.py`. Ověř kartu s ručním profilem i s `managed: withings`.

Balíčky můžeš ověřit místně příkazem `node package.mjs packages` z kořene repozitáře. Skript čte commit `HEAD`. Cílová složka `packages` ještě nesmí existovat.

## Vydání na GitHubu

- [ ] Vytvoř tag `vX.Y.Z` na ověřeném commitu z `main` a odešli jen tento tag. Například verzi `0.3.0` odpovídá `v0.3.0`. Při neshodě verze úloha `package` selže.
- [ ] V **Actions → Checks** vyber běh pro tag a ověř SHA commitu. Po úspěchu stáhni artefakt `body-composition-card-<SHA>` a rozbal vnější archiv.
- [ ] V rozbalené složce spusť `sha256sum --check SHA256SUMS.txt`. V PowerShellu můžeš porovnat výstup `Get-FileHash -Algorithm SHA256 -Path *.js` s odpovídajícím řádkem v `SHA256SUMS.txt`.
- [ ] V **Releases** připrav vydání pro existující tag. Vlož poznámky k této verzi a přilož `ha-body-composition-card.js` a `SHA256SUMS.txt`. Zachovej přesný název souboru JavaScriptu, aby jej HACS našel.
- [ ] Zveřejni vydání a ověř instalaci i aktualizaci přes Marketplace nebo HACS. Po obnovení stránky zkontroluj kartu, graf a vizuální editor.
