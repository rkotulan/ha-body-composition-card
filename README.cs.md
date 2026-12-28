# Body Composition Card

[English](README.md) · [Úplný příklad YAML](docs/example.yaml) · [Vývoj a vydávání verzí](CONTRIBUTING.cs.md) · [Přehled změn](CHANGELOG.md) · [Licence MIT](LICENSE)

Karta pro Home Assistant zobrazuje vývoj hmotnosti a složení těla. Pro začátek stačí jediný senzor hmotnosti. Další osoby, senzory a barevná pásma přidáš v českém vizuálním editoru.

<p><img src="docs/mobile-cs.png" width="330" alt="Česká karta s ukázkovými údaji v tmavém režimu"></p>

## Instalace přes Marketplace

[![Otevřít kartu v Home Assistantu](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=rkotulan&repository=ha-body-composition-card&category=plugin)

1. V Home Assistantu od verze 2026.11 otevři **Nastavení → Marketplace → ⋮ → Vlastní repozitáře → Přidat z odkazu**. Pro přidání potřebuješ oprávnění správce a propojení s GitHubem.
2. Vlož `https://github.com/rkotulan/ha-body-composition-card`, klikni na **Přidat** a otevři **Body Composition Card**.
3. Vyber **Nainstalovat** a po výzvě klikni na **Znovu načíst**. Marketplace přidá zdroj automaticky.
4. V režimu úprav nástěnky přidej **Body Composition Card** a vyber senzor hmotnosti pro každý profil.

### Starší instalace s HACS

1. V nabídce HACS otevři **Vlastní repozitáře** (Custom repositories).
2. Přidej `https://github.com/rkotulan/ha-body-composition-card` a zvol typ **Dashboard**.
3. Vyhledej **Body Composition Card**, stáhni ji a obnov stránku.
4. V režimu úprav nástěnky přidej **Body Composition Card**. Vyber senzor hmotnosti.

Pokud kartu nenajdeš, ověř v nastavení zdrojů nástěnky, že je jako modul JavaScript registrován `/hacsfiles/ha-body-composition-card/ha-body-composition-card.js`. Stačí jedna registrace. Pomoci může [návod HACS](https://www.hacs.xyz/docs/faq/custom_repositories/).

Při ruční instalaci stáhni [ha-body-composition-card.js](https://github.com/rkotulan/ha-body-composition-card/releases/latest/download/ha-body-composition-card.js) do `/config/www/`, přidej modul JavaScript `/local/ha-body-composition-card.js` a obnov stránku.

## Nastavení

- **Nastavení karty** umožňuje změnit nadpis, jazyk, jednotku, výchozí období a senzor poslední synchronizace.
- V části **Profily** vyplň jméno a vyber barvu. Senzory vyhledáš podle názvu nebo ID. Každá osoba potřebuje vlastní senzor hmotnosti. Další osobu přidáš tlačítkem **Přidat profil**. Šipky mění pořadí.
- **Volitelné senzory** zahrnují tep, tuk, svaly, vodu, kosti, viscerální tuk, BMR a metabolický věk. Pro srovnání s metabolickým věkem vyplň věk nebo vyber senzor věku.
- **Vlastní pásma** zobrazí zelený úsek a polohu naměřené hodnoty. U složení těla vyplň procenta, u viscerálního tuku jednotky senzoru. Bez nastavených mezí karta hodnoty nehodnotí. Ukázkové údaje a pásma jsou smyšlené.

## Profily z Withings Local Manageru

Karta 0.3.0 umí doplnit potvrzené profily ze [správce](https://github.com/rkotulan/ha-withings-local-manager/blob/main/README.cs.md) od verze 0.8.0. Pro novou instalaci použij správce 0.15.0. V editoru vyber **Profily z Withings Local → Doplnit potvrzené profily** nebo do ruční karty vlož tento YAML.

```yaml
type: custom:body-composition-card
managed: withings
language: auto
days: 7
```

Karta jednou za minutu aktualizuje seznam podle oprávnění v HA. Ručně přidaný profil se stejnou entitou hmotnosti má přednost. U starších propojení pouze s hmotností bere karta čas ze správce. Další senzory můžeš připojit ručně.

## Příklad YAML

```yaml
type: custom:body-composition-card
title: Zdraví
language: auto
unit: auto
days: 7
profiles:
  - name: Alex
    weight: sensor.alex_weight
    measured_at: sensor.alex_time
    fat: sensor.alex_fat
    muscle: sensor.alex_muscle
  - name: Sam
    weight: sensor.sam_weight
```

Nahraď ID vlastními entitami. Pokud máš pouze hmotnost, ostatní senzory vynech. [Úplný příklad](docs/example.yaml) obsahuje i nastavení pásem a synchronizace.

| Volba | Možnosti |
| --- | --- |
| `language` | `auto` přebírá jazyk HA, `cs` čeština, `en` angličtina |
| `unit` | `auto`, `kg`, `lb`. Automaticky se gramy převádějí na kilogramy a jednotka st na libry. |
| `days` | 1 (dnes), 7, 14 nebo 30 kalendářních dní |
| `measured_at` | Volitelný senzor původního času vážení. Doporučený formát je ISO s časovým pásmem. |
| `fat`, `muscle`, `water`, `bone` | Hmotnost nebo procenta. Procentní senzor musí mít jednotku %. U hmotnosti se podíl vypočítá z aktuální váhy. |
| `heart_rate`, `visceral_fat`, `bmr`, `metabolic_age` | Další volitelné číselné senzory |
| `age_entity`, `age` | Senzor se stavem nebo atributem `age` má přednost před ručně zadaným věkem. |

## Jak číst graf

Pokud senzor nemá aktuální hmotnost, karta zobrazí poslední platné vážení z historie za posledních 30 dní. U hodnoty uvidíš její původ a čas měření. Přepnutí období grafu tento údaj nezmění. K výpočtu aktuálních procent se historická hmotnost nepoužívá.

Klepnutím na bod nebo šipkami v grafu zjistíš hodnotu i čas. Změna vedle hmotnosti porovnává první a poslední měření ve zvoleném období. Pod grafem je až pět posledních záznamů. BMR se porovnává s první dostupnou hodnotou za 14 dní. Kliknutím na hodnotu otevřeš detail entity.

Dostupnost historie závisí na nastavení Recorderu. Bez senzoru času se zobrazují změny hmotnosti v HA. Se senzorem času se opakovaně přijatá stejná měření sloučí podle původního času. Vybírej senzory, které se aktualizují společně. Při zpoždění mezi nimi může být přiřazení nepřesné. Pokud integrace předá jen poslední měření z dávky, kartu nelze použít k obnovení chybějících bodů. Datum bez časového pásma se interpretuje v místním čase prohlížeče.

Karta používá stávající entity HA. Párování a rozpoznávání uživatelů řeší integrace váhy. Přepínání profilů neslouží k řízení přístupu. Na sdílené nástěnce zpřístupni jen údaje, které mají její uživatelé vidět.

## Volitelná historie Withings

Karta sloučí měření z Recorderu a správce podle původního času. V jednom přenosu tak může přijít více vážení. Při ručním nastavení vyber přiřazený senzor hmotnosti a odpovídající čas `measured_at`. Bez propojení karta používá Recorder.

Když po restartu chybí aktuální hmotnost, karta může dohledat i složení těla. Potřebuje záznam správce, odpovídající čas a hmotnost v Recorderu a historii příslušných senzorů. Při nejednoznačné shodě, přesunu nebo vyřazení měření se podrobnosti nedoplní. Zkontroluj, zda Recorder ukládá i čas a senzory složení těla.

Správce HA může u řádku vybrat **Označit jako chybné** a později **Vrátit do grafu**. Chybný řádek zůstane v seznamu. Graf, rozdíly i hlavní hodnota počítají jen s platnými váženími. Pokud bylo chybné poslední vážení, karta skryje jeho složení těla. Starší řádky rozbalíš tlačítkem pod seznamem. Označení se uloží v HA pro všechny uživatele i u starších bodů z Recorderu. Původní záznamy, senzory a nastavení váhy se nemění.

Zdrojový kód je pod [licencí MIT](LICENSE). Na snímcích jsou [ikony Pictogrammers](docs/MDI-LICENSE.txt).
