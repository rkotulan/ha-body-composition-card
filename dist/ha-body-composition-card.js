// Body Composition Card v0.3.0 | MIT | github.com/rkotulan/ha-body-composition-card
(() => { "use strict";
const tag = "body-composition-card"; if(customElements.get(tag))return;
const languages = {"en":{"managed":"Withings Local profiles","manualOnly":"Manual profiles only","automatic":"Include confirmed profiles","title":"Body composition","excludePoint":"Mark as incorrect","restorePoint":"Restore to chart","omitted":"Incorrect · off chart","allPoints":"Show all weigh-ins","less":"Show last five","flagError":"Could not save your change. Refresh history and try again.","caption":"Card title","weight":"Weight","measured_at":"Weigh-in time","heart_rate":"Heart rate","fat":"Body fat","muscle":"Muscle mass","water":"Body water","bone":"Bone mass","visceral_fat":"Visceral fat","bmr":"BMR","metabolic_age":"Metabolic age","age":"Age in years","age_entity":"Age sensor","invalid":"Check the card configuration","invalidRange":"Enter both limits in ascending order. Percentages must be between 0 and 100.","color":"Color","sync":"Last sync","days":"Chart period","unit":"Weight unit","profile":"Profile","profiles":"Profiles","details":"Heart rate and body composition","composition":"Body composition","metabolism":"Metabolism","below":"Below range","above":"Above range","within":"In range","legend":"Green marks the ranges you set for this profile.","since":"Since","baseline":"First value in the last 14 days","comparison":"Change over 14 days","ageLabel":"Actual age","years":"yr","year":"yr","fewYears":"yr","index":"index","energy":"kcal/day","graph":"Weight chart. Use the arrow keys to explore readings.","today":"Today","dayUnit":"days","loading":"Loading history…","unavailable":"History unavailable","retry":"Try again","noRecords":"No readings in this period","one":"weigh-in","many":"weigh-ins","range":"Range","next":"The next reading will extend the chart.","reload":"Refresh history","last":"Last weigh-in","recorded":"Last weigh-in from history","recent":"Recent weigh-ins","history":"History","waiting":"Waiting for a reading","missing":"Weight sensor unavailable","missingTime":"Weigh-in time unavailable","unsupported":"Unsupported weight unit","delta":"Change since the first reading in this period","configure":"Choose a weight sensor in the card editor.","setup":"Card settings","auto":"Automatic","language":"Language","name":"Name","add":"Add profile","remove":"Remove profile","confirm":"Remove this profile from the card? Sensor history will be preserved.","earlier":"Move profile left","later":"Move profile right","required":"Required","optional":"Optional sensors","bands":"Personal ranges","bandHelp":"Set both limits or leave both empty. Use percentages for body composition and the sensor scale for visceral fat.","lower":"Lower","upper":"Upper","entity":"Search by name or entity ID","sourceHelp":"Only weight is required. Select a timestamp sensor if the scale reports the original measurement time.","metricHelp":"Select only the sensors for this person. Fat, muscle, water and bone can be reported in mass units or percent.","ageHelp":"The age sensor takes priority over a fixed age.","clear":"Clear","choose":"Choose a profile","noMatch":"No matching entities","duplicate":"This weight sensor is already assigned to another profile.","source":"Sensor"},"cs":{"managed":"Profily z Withings Local","manualOnly":"Jen ručně nastavené","automatic":"Doplnit potvrzené profily","title":"Složení těla","excludePoint":"Označit jako chybné","restorePoint":"Vrátit do grafu","omitted":"Chybné · mimo graf","allPoints":"Zobrazit všechna vážení","less":"Zobrazit posledních pět","flagError":"Změnu se nepodařilo uložit. Obnov historii a zkus to znovu.","caption":"Název karty","weight":"Hmotnost","measured_at":"Čas vážení","heart_rate":"Tep","fat":"Tělesný tuk","muscle":"Svalová hmota","water":"Voda v těle","bone":"Kostní hmota","visceral_fat":"Viscerální tuk","bmr":"BMR","metabolic_age":"Metabolický věk","age":"Věk v letech","age_entity":"Senzor věku","invalid":"Zkontroluj nastavení karty","invalidRange":"Zadej obě meze vzestupně. Procenta musí být mezi 0 a 100.","color":"Barva","sync":"Poslední přenos","days":"Období grafu","unit":"Jednotka hmotnosti","profile":"Profil","profiles":"Profily","details":"Tep a složení těla","composition":"Složení těla","metabolism":"Metabolismus","below":"Pod pásmem","above":"Nad pásmem","within":"V pásmu","legend":"Zeleně jsou vyznačena pásma nastavená pro tento profil.","since":"Od","baseline":"První hodnota za posledních 14 dní","comparison":"Změna za 14 dní","ageLabel":"Skutečný věk","years":"let","year":"rok","fewYears":"roky","index":"index","energy":"kcal/den","graph":"Graf hmotnosti. Šipkami procházej jednotlivá vážení.","today":"Dnes","dayUnit":"dní","loading":"Načítám historii…","unavailable":"Historie nedostupná","retry":"Zkusit znovu","noRecords":"V tomto období nejsou žádná vážení","one":"vážení","many":"vážení","range":"Rozmezí","next":"Další vážení doplní graf.","reload":"Obnovit historii","last":"Poslední vážení","recorded":"Poslední vážení z historie","recent":"Poslední vážení","history":"Historie","waiting":"Čekám na vážení","missing":"Senzor hmotnosti není dostupný","missingTime":"Čas vážení není dostupný","unsupported":"Nepodporovaná jednotka hmotnosti","delta":"Změna od prvního vážení v tomto období","configure":"V editoru karty vyber senzor hmotnosti.","setup":"Nastavení karty","auto":"Automaticky","language":"Jazyk","name":"Jméno","add":"Přidat profil","remove":"Odebrat profil","confirm":"Odebrat tento profil z karty? Historie senzorů zůstane zachovaná.","earlier":"Posunout profil doleva","later":"Posunout profil doprava","required":"Povinné","optional":"Volitelné senzory","bands":"Vlastní pásma","bandHelp":"Vyplň obě meze, nebo je nech prázdné. Pro složení těla použij procenta a pro viscerální tuk stupnici senzoru.","lower":"Dolní","upper":"Horní","entity":"Hledat název nebo ID entity","sourceHelp":"Povinná je jen hmotnost. Pokud váha hlásí původní čas měření, vyber i senzor času.","metricHelp":"Vyber jen senzory této osoby. Tuk, svaly, voda a kosti mohou být v jednotkách hmotnosti nebo v procentech.","ageHelp":"Senzor věku má přednost před ručně zadaným věkem.","clear":"Vymazat","choose":"Vyber profil","noMatch":"Nenalezeny žádné entity","duplicate":"Tento senzor hmotnosti už používá jiný profil.","source":"Senzor"}};
const styles = ":host {\n  display: block;\n  color: var(--primary-text-color);\n  font: inherit;\n  --soft: var(--secondary-text-color);\n  --card: var(--ha-card-background, var(--card-background-color, #fff));\n  --border: color-mix(in srgb, currentColor 12%, transparent);\n  --muted: color-mix(in srgb, currentColor 5%, transparent);\n  --mdc-icon-size: 21px;\n}\n* {\n  box-sizing: border-box;\n}\nmain {\n  width: min(1140px, 100%);\n  margin: 0 auto;\n  padding: 24px clamp(14px, 3vw, 34px) 30px;\n  container-type: inline-size;\n  font-variant-numeric: tabular-nums;\n  --accent: color-mix(in srgb, var(--tone) 63%, var(--primary-text-color));\n  --tint: color-mix(in srgb, var(--tone) 12%, transparent);\n}\nbutton {\n  cursor: pointer;\n  background: none;\n  border: none;\n  color: inherit;\n  font: inherit;\n  line-height: 1.35;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  justify-content: center;\n  padding: 0;\n  transition: background 0.15s;\n  border-radius: 10px;\n}\nbutton:hover {\n  background: var(--muted);\n}\nbutton:focus-visible,\n.plot:focus-visible {\n  outline: 2px solid var(--primary-color);\n  outline-offset: 3px;\n}\nh1,\nh2,\np {\n  margin: 0;\n}\nh1 {\n  font-size: clamp(20px, 3cqw, 26px);\n  font-weight: 620;\n  letter-spacing: -0.7px;\n}\nh2 {\n  font-size: 17px;\n  font-weight: 600;\n  letter-spacing: -0.2px;\n}\nheader,\n.row,\n.top,\n.period,\n.heading,\n.key,\n.info,\n.stamp,\n.tools,\n.stat,\n.log {\n  display: flex;\n  align-items: center;\n}\nheader,\n.top,\n.row,\n.log {\n  justify-content: space-between;\n}\n.heading {\n  gap: 12px;\n}\n.sync {\n  color: var(--soft);\n  font-size: 12px;\n  line-height: 1.55;\n  text-align: left;\n  justify-content: flex-start;\n}\n.syncWarning {\n  display: flex;\n  gap: 10px;\n  padding: 12px 15px;\n  margin-top: 14px;\n  border-radius: 12px;\n  text-align: left;\n  justify-content: flex-start;\n  line-height: 1.45;\n  font-size: 14px;\n  color: var(--primary-text-color);\n  background: color-mix(in srgb, #e59128 13%, transparent);\n  width: 100%;\n}\n.syncWarning ha-icon {\n  color: #d79030;\n  flex: none;\n}\n.device,\n.mi {\n  display: grid;\n  place-items: center;\n  background: var(--tint);\n  color: var(--accent);\n  border-radius: 14px;\n  width: 44px;\n  height: 44px;\n  --mdc-icon-size: 26px;\n}\nheader .tools button {\n  width: 38px;\n  height: 38px;\n  color: var(--soft);\n}\nnav {\n  display: grid;\n  grid-template-columns: repeat(5, minmax(0, 1fr));\n  gap: 7px;\n  background: var(--card);\n  border: 1px solid var(--border);\n  border-radius: 18px;\n  padding: 6px;\n  margin: 20px 0 16px;\n}\nnav button {\n  min-height: 51px;\n  font-size: 15px;\n  font-weight: 550;\n  border-radius: 13px;\n  gap: 10px;\n}\nnav i {\n  display: grid;\n  place-items: center;\n  background: color-mix(in srgb, var(--c) 12%, transparent);\n  color: color-mix(in srgb, var(--c) 66%, var(--primary-text-color));\n  width: 31px;\n  height: 31px;\n  border-radius: 100%;\n  font-size: 14px;\n  font-style: normal;\n  font-weight: 650;\n}\nnav button[aria-pressed=\"true\"] {\n  background: var(--tint);\n  color: var(--accent);\n}\nnav button[aria-pressed=\"true\"] i {\n  background: var(--tone);\n  color: white;\n}\n.layout {\n  display: grid;\n  grid-template-columns: minmax(0, 1.9fr) minmax(295px, 1fr);\n  gap: 16px;\n}\narticle {\n  min-width: 0;\n  background: var(--card);\n  border: 1px solid var(--border);\n  border-radius: 20px;\n  padding: 22px;\n  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.025);\n}\n.graph {\n  position: relative;\n  display: flex;\n  flex-direction: column;\n}\n.period {\n  padding: 3px;\n  gap: 2px;\n  border-radius: 11px;\n  background: var(--muted);\n  font-size: 13px;\n  color: var(--soft);\n}\n.period button {\n  padding: 6px 11px;\n  font-weight: 500;\n  min-height: 31px;\n  border-radius: 8px;\n}\n.period button[aria-pressed=\"true\"] {\n  background: var(--card);\n  color: var(--primary-text-color);\n  box-shadow: 0 1px 5px #0001;\n}\n.key {\n  gap: 12px;\n  flex-wrap: wrap;\n  margin: 15px 0 4px;\n}\n.weight {\n  font-weight: 620;\n  letter-spacing: -1.6px;\n  font-size: clamp(38px, 5.3cqw, 52px);\n  line-height: 1.15;\n  display: flex;\n  align-items: baseline;\n  gap: 8px;\n}\n.weight small {\n  font-size: 20px;\n  font-weight: 450;\n  letter-spacing: 0;\n  color: var(--soft);\n}\n.stamp {\n  gap: 8px;\n  color: var(--soft);\n  font-size: 13px;\n  line-height: 1.6;\n}\n.pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  border-radius: 30px;\n  font-weight: 550;\n  font-size: 13px;\n  background: var(--tint);\n  color: var(--accent);\n  padding: 5px 10px;\n  --mdc-icon-size: 17px;\n}\n.chart {\n  margin-top: auto;\n  padding-top: 27px;\n}\n.plot {\n  position: relative;\n  height: clamp(148px, 19cqw, 222px);\n  margin: 0 16px 25px 48px;\n  outline: none;\n  cursor: crosshair;\n  touch-action: pan-y;\n}\n.plot svg {\n  position: absolute;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  overflow: visible;\n}\n.tick,\n.day {\n  font-size: 12px;\n  color: var(--soft);\n  line-height: 1;\n  position: absolute;\n  white-space: nowrap;\n  pointer-events: none;\n}\n.tick {\n  right: calc(100% + 10px);\n  transform: translateY(-50%);\n}\n.day {\n  top: calc(100% + 12px);\n  transform: translateX(-50%);\n}\n.guide {\n  position: absolute;\n  left: 0;\n  right: 0;\n  border-top: 1px dashed var(--border);\n}\n.dot {\n  position: absolute;\n  transform: translate(-50%, -50%);\n  background: var(--accent);\n  border: 2px solid var(--card);\n  border-radius: 50%;\n  width: 11px;\n  height: 11px;\n  pointer-events: none;\n}\n.dot.last,\n.dot.active {\n  box-shadow: 0 0 0 5px var(--tint);\n  width: 14px;\n  height: 14px;\n}\n.tooltip {\n  position: absolute;\n  pointer-events: none;\n  z-index: 4;\n  border-radius: 11px;\n  padding: 9px 13px;\n  background: var(--primary-text-color);\n  color: var(--card);\n  box-shadow: 0 3px 12px #0002;\n  line-height: 1.45;\n  font-size: 13px;\n  white-space: nowrap;\n  transform: translate(-50%, -110%);\n}\n.under {\n  margin-top: 32px;\n  gap: 5px;\n  flex-wrap: wrap;\n  font-size: 13px;\n  color: var(--soft);\n}\n.under strong {\n  font-weight: 550;\n  color: var(--primary-text-color);\n}\n.stat {\n  width: 100%;\n  justify-content: flex-start;\n  gap: 12px;\n  padding: 13px 3px;\n  text-align: left;\n}\n.stat + .stat {\n  border-top: 1px solid var(--border);\n  border-radius: 0;\n}\n.stat b {\n  margin-left: auto;\n  font-size: 17px;\n  white-space: nowrap;\n  font-weight: 600;\n}\n.stat small {\n  font-size: 12px;\n  font-weight: 400;\n  color: var(--soft);\n}\n.mi {\n  background: color-mix(in srgb, var(--m) 12%, transparent);\n  color: var(--m);\n  width: 37px;\n  height: 37px;\n  border-radius: 12px;\n  --mdc-icon-size: 21px;\n  flex-shrink: 0;\n}\n.details {\n  display: flex;\n  flex-direction: column;\n}\n.details .stats {\n  display: flex;\n  flex: 1;\n  flex-direction: column;\n  justify-content: space-evenly;\n  margin-top: 8px;\n}\n.logs {\n  margin-top: 16px;\n}\n.logs .top {\n  margin-bottom: 12px;\n}\n.log {\n  font-size: 14px;\n  padding: 12px 0;\n  gap: 12px;\n  border-top: 1px solid var(--border);\n}\n.log .flag {\n  min-height: 36px;\n  padding: 6px 10px;\n  font-size: 13px;\n  border: 1px solid var(--border);\n  color: var(--soft);\n}\n.log .flag:hover, .log .flag[aria-pressed=true] {\n  color: var(--accent);\n  background: var(--tint);\n}\n.log.omitted b { text-decoration: line-through; color: var(--soft); }\n.log.omitted small { display:block; color:var(--warning-color,#bb7319); }\n.logs .log:has(.flag) { flex-wrap:wrap; gap:8px; }\n.logs .log:has(.flag) time { min-width:125px; }\n@container (max-width:510px) {\n  .log .flag { flex-basis:100%; }\n}\n.log time {\n  flex: 1;\n}\n.log b {\n  font-weight: 600;\n}\n.log span {\n  width: 85px;\n  text-align: right;\n  font-size: 13px;\n  color: var(--soft);\n}\n.link {\n  font-size: 13px;\n  color: var(--accent);\n  padding: 6px 4px;\n  --mdc-icon-size: 17px;\n}\n.empty {\n  display: grid;\n  justify-items: center;\n  align-content: center;\n  gap: 10px;\n  margin: auto;\n  padding: 30px 6px;\n  min-height: 185px;\n  color: var(--soft);\n  text-align: center;\n  --mdc-icon-size: 34px;\n}\n@container (max-width:820px) {\n  .layout {\n    grid-template-columns: 1fr;\n  }\n  nav button {\n    gap: 6px;\n  }\n  article {\n    padding: 18px;\n  }\n  .stat {\n    padding: 10px 0;\n  }\n  .plot {\n    height: 180px;\n  }\n}\n@container (max-width:575px) {\n  nav {\n    gap: 2px;\n    margin: 14px 0 12px;\n    padding: 4px;\n  }\n  nav button {\n    flex-direction: column;\n    font-size: 12px;\n    gap: 4px;\n    padding: 6px 1px;\n  }\n  nav i {\n    width: 27px;\n    height: 27px;\n    font-size: 12px;\n  }\n  .period button {\n    font-size: 12px;\n    padding: 5px 7px;\n  }\n  article {\n    padding: 16px;\n    border-radius: 16px;\n  }\n  .layout {\n    gap: 12px;\n  }\n  .logs {\n    margin-top: 12px;\n  }\n  .log {\n    font-size: 13px;\n    gap: 6px;\n  }\n  .log span {\n    width: 66px;\n    font-size: 12px;\n  }\n  .plot {\n    margin-left: 42px;\n    height: 150px;\n  }\n  .heading {\n    gap: 8px;\n  }\n  .device {\n    width: 36px;\n    height: 36px;\n    --mdc-icon-size: 23px;\n  }\n  .period {\n    gap: 0;\n  }\n  .top {\n    flex-wrap: wrap;\n    gap: 7px;\n  }\n  .key {\n    margin-top: 12px;\n  }\n  .under {\n    font-size: 12px;\n  }\n  .stamp {\n    font-size: 12px;\n  }\n  h2 {\n    font-size: 16px;\n  }\n}\n.metabolism {\n  display: grid;\n  grid-template-columns: repeat(3, minmax(0, 1fr));\n  gap: 16px;\n  margin-top: 16px;\n}\n.metric {\n  background: var(--card);\n  border: 1px solid var(--border);\n  border-radius: 20px;\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n  gap: 0;\n  min-width: 0;\n  padding: 19px 22px 18px;\n  text-align: left;\n}\n.metric:hover {\n  background: color-mix(in srgb, var(--card) 94%, var(--tone));\n}\n.metric .heading {\n  gap: 10px;\n  font-size: 15px;\n  font-weight: 600;\n  line-height: 1.25;\n}\n.metric .heading > ha-icon {\n  margin-left: auto;\n  color: var(--soft);\n  --mdc-icon-size: 16px;\n}\n.metric b {\n  font-size: 30px;\n  font-weight: 620;\n  letter-spacing: -0.7px;\n  line-height: 1.2;\n  margin: 13px 0 4px;\n  white-space: nowrap;\n}\n.metric b small {\n  font-weight: 450;\n  font-size: 14px;\n  letter-spacing: 0;\n  color: var(--soft);\n}\n.reference,\n.fraction,\n.ruler,\n.legend {\n  color: var(--soft);\n  font-size: 12px;\n  line-height: 1.4;\n}\n.reference {\n  margin-bottom: 17px;\n}\n.rail {\n  display: block;\n  position: relative;\n  height: 8px;\n  flex-shrink: 0;\n  border-radius: 20px;\n  margin: 0 6px;\n  margin-top: auto;\n  --green: #21bd8c;\n  --outer: color-mix(in srgb, var(--secondary-text-color) 29%, var(--card));\n}\n.rail.band {\n  height: 6px;\n  margin: 7px 5px 2px;\n  background: linear-gradient(\n    to right,\n    var(--outer) 33.333%,\n    var(--green) 33.333% 66.667%,\n    var(--outer) 66.667%\n  );\n}\n.visceral {\n  background: linear-gradient(to right, var(--green) 25%, #efb456 25%, #e17d54);\n}\n.energy {\n  background: linear-gradient(to right, #64c4da, #5a95e6, #9d72d4);\n}\n.age {\n  background: linear-gradient(\n    to right,\n    #1aaf99,\n    #72c7ad 49%,\n    #edcb77 51%,\n    #e69250\n  );\n}\n.rail.vacant {\n  opacity: 0.55;\n}\n.rail i,\n.rail em {\n  position: absolute;\n  top: 50%;\n  transform: translate(-50%, -50%);\n  display: block;\n}\n.rail i {\n  background: var(--card);\n  height: 100%;\n  width: 2px;\n}\n.rail em {\n  width: 14px;\n  height: 14px;\n  background: var(--primary-text-color);\n  border: 2px solid var(--card);\n  border-radius: 100%;\n  box-shadow: 0 1px 4px #0005;\n}\n.band em {\n  width: 12px;\n  height: 12px;\n}\n.ruler {\n  position: relative;\n  margin: 7px 5px 0;\n  height: 16px;\n}\n.ruler span {\n  position: absolute;\n  transform: translateX(-50%);\n}\n.ruler span:first-child {\n  transform: none;\n}\n.ruler span:last-child {\n  transform: translateX(-100%);\n}\n.legend {\n  display: flex;\n  align-items: flex-start;\n  gap: 7px;\n  margin: 11px 5px 0;\n  --mdc-icon-size: 15px;\n}\n.legend ha-icon {\n  flex: none;\n}\n.details .stat {\n  padding: 10px 0;\n  gap: 10px;\n}\n.statBody {\n  display: block;\n  flex: 1;\n  min-width: 0;\n}\n.statBody .row {\n  gap: 6px;\n  font-size: 14px;\n  font-weight: 500;\n  line-height: 1.35;\n}\n.statBody .row b {\n  font-size: 16px;\n}\n.fraction {\n  display: flex;\n  justify-content: space-between;\n  gap: 5px;\n  flex-wrap: wrap;\n  font-size: 11.5px;\n  margin-top: 2px;\n}\n.fraction strong {\n  font-weight: 600;\n  color: var(--primary-text-color);\n}\n@container (min-width:821px) {\n  .layout:has(.details) {\n    grid-template-columns: minmax(0, 1.67fr) minmax(338px, 1fr);\n  }\n}\n@container (max-width:940px) {\n  .metric {\n    padding: 16px;\n  }\n  .metric .heading {\n    gap: 7px;\n    font-size: 14px;\n  }\n  .metric .heading > ha-icon {\n    display: none;\n  }\n}\n@container (max-width:755px) {\n  .metabolism {\n    grid-template-columns: 1fr;\n    gap: 12px;\n    margin-top: 12px;\n  }\n  .metric {\n    border-radius: 16px;\n    display: grid;\n    grid-template-columns: 1fr auto;\n    align-items: center;\n    gap: 0 6px;\n  }\n  .metric .heading {\n    font-size: 15px;\n  }\n  .metric b {\n    margin: 0;\n    font-size: 23px;\n  }\n  .metric b small {\n    font-size: 12px;\n  }\n  .metric .reference,\n  .metric .rail,\n  .metric .ruler {\n    grid-column: 1/-1;\n  }\n  .metric .reference {\n    margin: 8px 0 15px;\n  }\n  .metric .mi {\n    width: 31px;\n    height: 31px;\n  }\n  .metric .heading > ha-icon {\n    display: none;\n  }\n}\n@container (max-width:365px) {\n  .metric .heading {\n    font-size: 13px;\n  }\n  .metric b {\n    font-size: 20px;\n  }\n  .metric .mi {\n    display: none;\n  }\n  .statBody .row {\n    font-size: 13px;\n  }\n  .statBody .row b {\n    font-size: 15px;\n  }\n  .statBody .fraction {\n    font-size: 11px;\n  }\n  .details .stat {\n    gap: 7px;\n  }\n}\n@media (max-width: 600px) {\n  main {\n    padding: 13px 10px 20px;\n  }\n}\nha-card {\n  display: block;\n  background: transparent;\n  border: 0;\n  box-shadow: none;\n  color: var(--primary-text-color);\n  overflow: hidden;\n}\nmain {\n  min-width: 0;\n}\nheader {\n  gap: 12px;\n}\nh1,\n.heading {\n  min-width: 0;\n  overflow-wrap: anywhere;\n}\nnav {\n  display: flex;\n  overflow: auto;\n  scrollbar-width: thin;\n}\nnav button {\n  flex: 1 0 105px;\n  min-width: 0;\n  padding: 5px 12px;\n}\nnav button span {\n  max-width: 16ch;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\nnav i,\n.device {\n  flex: none;\n}\n.top {\n  flex-wrap: wrap;\n  gap: 8px;\n}\n.layout > .logs {\n  margin: 0;\n}\n.layout > .logs .log {\n  flex-wrap: wrap;\n  font-size: 13px;\n}\n.layout > .logs .log span {\n  width: 75px;\n}\n.layout > .logs time {\n  min-width: 110px;\n}\n.log,\n.statBody .row {\n  flex-wrap: wrap;\n}\n.log time {\n  min-width: 100px;\n}\n.metabolism {\n  grid-template-columns: repeat(auto-fit, minmax(min(230px, 100%), 1fr));\n}\n.metric .heading {\n  flex-wrap: wrap;\n}\n.metric b {\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.metric .rail {\n  width: auto;\n}\n.energy,\n.age {\n  margin-top: auto;\n}\n.empty {\n  gap: 10px;\n}\n[hidden] {\n  display: none !important;\n}\n@container (max-width:755px) {\n  .metabolism {\n    grid-template-columns: 1fr;\n  }\n}\n@container (max-width:575px) {\n  nav button {\n    flex-basis: 68px;\n    padding: 5px;\n  }\n  nav button span {\n    max-width: 10ch;\n  }\n  .period button {\n    min-height: 33px;\n    padding: 5px 8px;\n  }\n  .log span {\n    width: auto;\n  }\n}\n@container (max-width:340px) {\n  .period button {\n    font-size: 11px;\n    padding: 4px 5px;\n  }\n  .metric {\n    grid-template-columns: 1fr;\n  }\n  .log {\n    flex-wrap: wrap;\n  }\n  .statBody .row b {\n    margin-left: 0;\n  }\n  .weight {\n    font-size: 34px;\n  }\n  .under {\n    font-size: 11px;\n  }\n  .plot {\n    margin-right: 15px;\n  }\n  .day {\n    font-size: 10px;\n  }\n}";
const editorStyles = "* {\n  box-sizing: border-box;\n}\n:host {\n  display: block;\n  color: var(--primary-text-color);\n  font: inherit;\n  --line: var(--divider-color, #d4dde2);\n  --panel: var(--card-background-color, #fff);\n  --soft: var(--secondary-text-color, #526672);\n}\n.row,\n.input {\n  display: flex;\n  align-items: end;\n  gap: 10px;\n}\n.row > * {\n  flex: 1;\n  min-width: 0;\n}\nlabel {\n  display: block;\n  font-weight: 500;\n  font-size: 14px;\n  margin: 12px 0 0;\n}\ninput,\nselect,\nbutton {\n  display: block;\n  min-width: 0;\n  border: 1px solid var(--line);\n  border-radius: 10px;\n  font: inherit;\n  color: inherit;\n  background: var(--panel);\n  padding: 9px 11px;\n  min-height: 44px;\n  margin-top: 5px;\n}\ninput,\nselect {\n  width: 100%;\n}\ninput:focus,\nselect:focus,\nbutton:focus-visible {\n  outline: 2px solid var(--primary-color, #008a82);\n  outline-offset: 1px;\n}\n.input {\n  gap: 4px;\n}\n.input button {\n  font-size: 21px;\n  border: 0;\n  padding: 0 10px;\n  color: var(--soft);\n}\nbutton {\n  cursor: pointer;\n  font-size: 14px;\n  font-weight: 600;\n}\n.color {\n  flex: 0 0 66px;\n}\n.color input {\n  padding: 4px;\n}\n.add {\n  background: var(--primary-color, #00776e);\n  color: var(--text-primary-color, #fff);\n  border: none;\n  overflow-wrap: anywhere;\n}\nbutton[disabled] {\n  opacity: 0.35;\n}\nbutton[data-step] {\n  flex: 0 0 46px;\n}\nbutton[data-remove] {\n  color: var(--error-color, #bf3036);\n}\nsummary {\n  cursor: pointer;\n  padding: 14px 0;\n  font-weight: 600;\n}\ndetails {\n  margin: 12px 0;\n  border-bottom: 1px solid var(--line);\n}\ndetails[open] {\n  padding-bottom: 14px;\n}\np,\nsmall {\n  font-size: 13px;\n  color: var(--soft);\n  line-height: 1.45;\n}\nsmall[role=\"alert\"] {\n  color: var(--error-color, #bf3036);\n}\nfieldset {\n  padding: 10px;\n  border: 1px solid var(--line);\n  border-radius: 12px;\n  margin: 12px 0;\n  min-width: 0;\n}\nfieldset label {\n  margin: 0;\n}\n.suggestions {\n  max-height: 210px;\n  overflow: auto;\n  background: var(--panel);\n  border-radius: 10px;\n  border: 1px solid var(--line);\n  padding: 5px;\n}\n.suggestions button {\n  width: 100%;\n  margin: 0;\n  text-align: left;\n  border: 0;\n  overflow-wrap: anywhere;\n}\n.suggestions small {\n  display: block;\n  font-weight: 400;\n}\n.suggestions button:hover,\n.suggestions [aria-selected=\"true\"] {\n  background: color-mix(\n    in srgb,\n    var(--primary-color, #008a82) 15%,\n    transparent\n  );\n}\n[hidden] {\n  display: none !important;\n}";
// SPDX-License-Identifier: MIT
const palette = [
  "#008a82",
  "#9254bd",
  "#397ac5",
  "#c46d30",
  "#508d57",
  "#cd5477",
];
const parts = ["fat", "muscle", "water", "bone"];
const extras = ["visceral_fat", "bmr", "metabolic_age"];
const fields = [
  "weight",
  "measured_at",
  "heart_rate",
  ...parts,
  ...extras,
  "age_entity",
];
const entity = /^[a-z][a-z0-9_]*\.[a-z0-9_]+$/;
const color = /^#[\da-f]{6}$/i;
const periods = [1, 7, 14, 30];
function lang(config, hass) {
  const code = config?.language;
  return code === "en" || code === "cs"
    ? code
    : /^cs\b/i.test(
          hass?.locale?.language ||
            hass?.language ||
            globalThis.navigator?.language,
        )
      ? "cs"
      : "en";
}
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function normalized(config, t) {
  if (!config || (config.profiles != null && !Array.isArray(config.profiles)))
    throw Error(t.invalid);
  const profiles = (config.profiles?.length ? config.profiles : [{}]).map(
    (p, i) => {
      if (!p || typeof p !== "object" || Array.isArray(p))
        throw Error(t.invalid);
      for (const key of fields)
        if (p[key] && (typeof p[key] !== "string" || !entity.test(p[key])))
          throw Error(t.invalid + " · " + t[key]);
      if (p.color && !color.test(p.color))
        throw Error(t.invalid + " · " + t.color);
      if (
        p.age != null &&
        (!Number.isInteger(p.age) || p.age < 1 || p.age > 120)
      )
        throw Error(t.invalid + " · " + t.age);
      for (const [key, pair] of Object.entries(p.ranges ?? {})) {
        if (
          ![...parts, "visceral_fat"].includes(key) ||
          !Array.isArray(pair) ||
          pair.length !== 2 ||
          !pair.every(Number.isFinite) ||
          pair[0] < 0 ||
          pair[1] <= pair[0] ||
          (key !== "visceral_fat" && pair[1] > 100)
        )
          throw Error(t.invalidRange);
      }
      return {
        ...p,
        color: p.color || palette[i % palette.length],
        name: String(p.name || "").trim() || t.profile + " " + (i + 1),
      };
    },
  );
  const weights = profiles.map((p) => p.weight).filter(Boolean);
  if (new Set(weights).size !== weights.length) throw Error(t.duplicate);
  if (
    config.sync &&
    (typeof config.sync !== "string" || !entity.test(config.sync))
  )
    throw Error(t.invalid + " · " + t.sync);
  if (config.unit && !["auto", "kg", "lb"].includes(config.unit))
    throw Error(t.invalid + " · " + t.unit);
  return {
    ...config,
    profiles,
    days: periods.includes(config.days) ? config.days : 7,
  };
}
function numeric(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : NaN;
  if (typeof value !== "string" || !value.trim()) return NaN;
  const n = Number(value.trim().replace(",", "."));
  return Number.isFinite(n) ? n : NaN;
}
function timestamp(s) {
  const v = String(s ?? "").trim();
  if (/^\d{10}$/.test(v)) return Number(v) * 1000;
  if (/^\d{13}$/.test(v)) return Number(v);
  const compact = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(v);
  if (compact)
    return Date.parse(
      compact.slice(1, 4).join("-") + "T" + compact.slice(4).join(":") + "Z",
    );
  if (!/^\d{4}-\d\d-\d\d[T ]\d\d:\d\d/.test(v)) return NaN;
  return Date.parse(v.replace(" ", "T"));
}
const positive = (n) => Number.isFinite(n) && n > 0;
const factors = new Map([
  ["kg", 1],
  ["g", 0.001],
  ["lb", 0.45359237],
  ["lbs", 0.45359237],
  ["st", 6.35029318],
]);
function mass(n, source, target) {
  const result =
    (n * factors.get(String(source || target).toLowerCase())) /
    factors.get(target);
  return Number.isFinite(result) ? result : NaN;
}
const unitFor = (setting, source) =>
  setting === "kg" || setting === "lb"
    ? setting
    : /^(lbs?|st)$/i.test(source)
      ? "lb"
      : "kg";
function fraction(n, unit, weight, target) {
  if (!Number.isFinite(n) || n < 0) return NaN;
  const ratio =
    unit === "%"
      ? n
      : positive(weight)
        ? (100 * mass(n, unit, target)) / weight
        : NaN;
  return ratio >= 0 && ratio <= 100 ? ratio : NaN;
}
function startOfPeriod(now, days) {
  const date = new Date(now);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + 1 - days);
  return date.getTime();
}
function series(raw, id, changesOnly = false) {
  if (!id) return [];
  const rows = raw.find((list) => list?.[0]?.entity_id === id) || [];
  return rows
    .map((r) => ({
      t: timestamp(
        (changesOnly && r.last_changed) || r.last_updated || r.last_changed,
      ),
      s: r.state,
      unit: r.attributes?.unit_of_measurement,
    }))
    .filter((p) => Number.isFinite(p.t))
    .sort((a, b) => a.t - b.t);
}
// Pair at reception, then draw the timestamp recorded by the device.
// A repeat download with the same timestamp must not add another point.
function history(raw, p, source, target, start, now, live) {
  const rows = series(raw, p.weight, !p.measured_at),
    points = new Map();
  function add(t, v) {
    if (t >= start && t <= now + 60000 && positive(v)) points.set(t, { t, v });
  }
  function value(row) {
    return mass(numeric(row?.s), row?.unit || source, target);
  }
  if (p.measured_at) {
    let i = 0,
      previous;
    for (const row of series(raw, p.measured_at)) {
      const t = timestamp(row.s);
      while (i < rows.length && rows[i].t <= row.t + 1800) previous = rows[i++];
      if (!points.has(t)) add(t, value(previous));
    }
  } else {
    for (const row of rows) add(row.t, value(row));
  }
  if (live) add(live.t, live.v);
  return [...points.values()].sort((a, b) => a.t - b.t);
}
function chartScale(points) {
  let min = Infinity,
    max = -Infinity;
  for (const { v } of points) {
    min = Math.min(v, min);
    max = Math.max(v, max);
  }
  const step =
    [0.1, 0.2, 0.25, 0.5, 1, 2, 2.5, 5, 10, 20, 50, 100].find(
      (x) => x >= (max - min) / 3,
    ) || Math.ceil((max - min) / 3);
  const low = Math.round(((max + min) / 2 - 2 * step) / step) * step;
  return { min, max, step, low, hi: low + step * 4 };
}
// SPDX-License-Identifier: MIT
// Use the measured UTC second for identity. Pair local, offset-free Recorder
// timestamps with the corresponding wall clock returned by the HA instance.
function mergeLedger(records, ledger, convert = (v) => v) {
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
function recordedSnapshot(ledger, point, times, weights, fields) {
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

async function fetchLedger(hass, entity, edit = {}) {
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
function scheduleHistory(card, hass, entity, until = Date.now() + 900000) {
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

function withSeconds(text, at, ledger) {
  return ledger ? text + ":" + String(new Date(at).getSeconds()).padStart(2, "0") : text;
}

async function markReading(card, hass, entity, button) {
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

function measurementLog(card, rows, labels, stamp, weight, delta, empty) {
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
// SPDX-License-Identifier: MIT
const symbols = {
  heart_rate: ["heart-pulse", "#d95f77"],
  fat: ["water-percent", "#c27c22"],
  muscle: ["arm-flex-outline", "#806acd"],
  water: ["water-outline", "#268dd0"],
  bone: ["bone", "#609485"],
  visceral_fat: ["scale-bathroom", "#159c82"],
  bmr: ["fire", "#e58b39"],
  metabolic_age: ["calendar-account", "#8c70ce"],
};
function badge(key) {
  const [name, color] = symbols[key];
  return `<span class="mi" style="--m:${color}">${icon(name)}</span>`;
}
class CompositionCard extends HTMLElement {
  static getConfigElement() {
    return document.createElement(tag + "-editor");
  }
  static getStubConfig() {
    return { profiles: [{}] };
  }
  getCardSize() {
    return 10;
  }
  getGridOptions() {
    return { columns: 12, rows: "auto", min_columns: 6 };
  }
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.who = 0;
    this.serial = 0;
    this.raw = [];
    this.shadowRoot.addEventListener("click", (event) => {
      const button = event.target.closest("button");
      if (!button) return;
      const { person, days, entity: id, reload } = button.dataset;
      if (button.dataset.flag !== undefined)
        return markReading(this, this._hass, this.p.weight, button);
      if (button.dataset.expand) {
        this.expanded = !this.expanded;
        return this.draw();
      }
      if (person !== undefined && +person !== this.who) {
        this.who = +person;
        this.reset();
        this.update();
      } else if (days) {
        this.expanded = false;
        this.days = +days;
        this.draw();
      } else if (reload) this.refresh();
      else if (id)
        this.dispatchEvent(
          new CustomEvent("hass-more-info", {
            bubbles: true,
            composed: true,
            detail: { entityId: id },
          }),
        );
    });
  }
  get p() {
    return this.config.profiles[this.who];
  }
  get t() {
    return languages[this.code];
  }
  get locale() {
    return this.code === "cs" ? "cs-CZ" : "en-US";
  }
  num(n, d = 2) {
    return Number.isFinite(n)
      ? n.toLocaleString(this.locale, {
          minimumFractionDigits: d,
          maximumFractionDigits: d,
          useGrouping: false,
        })
      : "—";
  }
  short(n) {
    return n.toLocaleString(this.locale, {
      maximumFractionDigits: 3,
      useGrouping: false,
    });
  }
  diff(n) {
    return (
      (Math.abs(n) < 0.005 ? "" : n > 0 ? "+" : "−") + this.num(Math.abs(n))
    );
  }
  date(t) {
    return new Date(t).toLocaleDateString(this.locale, {
      day: "numeric",
      month: this.code === "cs" ? "numeric" : "short",
    });
  }
  time(t) {
    return new Date(t).toLocaleTimeString(this.locale, {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  }
  stamp(t) {
    return (
      new Date(t).toLocaleDateString(this.locale, {
        year: "numeric",
        month: "short",
        day: "numeric",
      }) +
      " · " +
      this.time(t)
    );
  }
  state(id) {
    return this._hass?.states?.[id];
  }
  reset() {
    ++this.serial;
    clearTimeout(this.timer);
    this.raw = [];
    this.ledger = null;
    this.expanded = this.flagError = false;
    this.error = false;
    this.busy = false;
    this.signature = null;
  }
  setConfig(config) {
    this.clearProfiles();
    this.original = config;
    this.code = lang(config, this._hass);
    this.config = normalized(config, this.t);
    this.who = Math.min(this.who, this.config.profiles.length - 1);
    this.days = this.config.days;
    this.reset();
    this.update();
  }
  set hass(hass) {
    if (this._hass?.user?.id !== hass?.user?.id) {
      this.reset();
      this.clearProfiles();
    }
    this._hass = hass;
    if (this.config && this.code !== lang(this.config, hass)) {
      this.code = lang(this.config, hass);
      this.config = this.members.length ? this.withProfiles(this.members) : normalized(this.original, this.t);
      this.signature = null;
    }
    this.update();
  }
  connectedCallback() {
    this.update();
  }
  disconnectedCallback() {
    this.clearProfiles();
    this.reset();
  }
  clearProfiles() {
    clearTimeout(this.profilesTimer);
    this.request = null;
    this.members = [];
    if (this.original) {
      this.config = normalized(this.original, this.t);
      this.who = Math.min(this.who, this.config.profiles.length - 1);
    }
  }
  withProfiles(members) {
    const manual = (this.original.profiles || []).filter(p => p.weight);
    const extra = members.filter(m => !manual.some(p => p.weight === m.weight));
    return normalized({...this.original, profiles:[
      ...manual, ...extra.map(m => ({...m, fromManager:true}))
    ]}, this.t);
  }
  async syncProfiles() {
    if (this.original.managed !== "withings" || this.request) return;
    const request = this.request = {};
    let members = [];
    try {
      members = await this._hass.callWS({type:"withings_local_manager/profiles"});
      this.withProfiles(members);
    } catch {
      members = [];
    }
    if (this.request !== request || !this.isConnected) return;
    this.profilesTimer = setTimeout(() => {
      this.request = null;
      this.syncProfiles();
    }, 60000);
    if (JSON.stringify(this.members) === JSON.stringify(members)) return;
    const weight = this.p.weight;
    this.members = members;
    this.config = this.withProfiles(members);
    this.who = Math.max(0, this.config.profiles.findIndex(p => p.weight === weight));
    this.reset();
    this.update();
  }
  update() {
    if (!this.isConnected || !this.config || !this._hass) return;
    this.syncProfiles();
    const p = this.p;
    const signature = String(this._hass.config?.components?.includes("withings_local_manager")) + JSON.stringify(
      [...fields.map((key) => p[key]), this.config.sync].map((id) => {
        const s = this.state(id);
        return [
          s?.state,
          s?.last_changed,
          s?.attributes?.unit_of_measurement,
          s?.attributes?.age,
        ];
      }),
    );
    if (signature === this.signature) return;
    const initial = this.signature === null;
    this.signature = signature;
    clearTimeout(this.timer);
    if (!p.weight) {
      this.draw();
      return;
    }
    if (initial) this.refresh();
    else {
      this.draw();
      this.timer = setTimeout(() => this.refresh(), 800);
    }
  }
  async refresh() {
    if (!this.isConnected || !this.p.weight) return;
    const id = ++this.serial,
      p = this.p,
      now = Date.now();
    clearTimeout(this.timer);
    this.busy = true;
    this.error = false;
    this.draw();
    const metrics = p.measured_at && this._hass.config?.components?.includes("withings_local_manager")
      ? Object.keys(symbols).map((key) => p[key]) : [];
    const ids = [...new Set([p.weight, p.measured_at, p.bmr, ...metrics].filter(Boolean))];
    const start = startOfPeriod(now, 30);
    const url =
      "history/period/" +
      new Date(start).toISOString() +
      "?filter_entity_id=" +
      ids.join(",") +
      "&end_time=" +
      encodeURIComponent(new Date(now).toISOString()) +
      (p.measured_at ? "" : "&skip_initial_state");
    const ledger = p.measured_at || p.fromManager ? fetchLedger(this._hass, p.weight).catch(() => undefined) : null;
    try {
      const raw = p.fromManager && !p.measured_at ? [] : await this._hass.callApi("GET", url);
      if (id !== this.serial) return;
      if (!Array.isArray(raw) || !raw.every(Array.isArray)) throw Error();
      this.raw = raw;
    } catch {
      if (id !== this.serial) return;
      this.error = true;
    }
    const saved = await ledger;
    if (id !== this.serial) return;
    if (saved !== undefined) this.ledger = saved;
    else this.error = true;
    this.busy = false;
    this.draw();
    scheduleHistory(this, this._hass, p.weight);
  }
  recordedDetails(point) {
    const p = this.p;
    if (!p.measured_at || !this.ledger || !point) return null;
    const seriesFor = (id) => series(this.raw, id);
    const unit = this.state(p.weight)?.attributes?.unit_of_measurement;
    return recordedSnapshot(this.ledger, point,
      seriesFor(p.measured_at).map(r => ({...r, at: timestamp(r.s)})),
      seriesFor(p.weight).map(r => ({...r, kg: mass(numeric(r.s), r.unit || unit || "kg", "kg")})),
      Object.fromEntries(Object.keys(symbols).filter(k => p[k]).map(k =>
        [k, seriesFor(p[k]).map(r => ({...r, value: numeric(r.s)}))])),
    );
  }
  metricState(key, saved) {
    const sensor = this.state(this.p[key]);
    if (!saved) return sensor;
    return {state: saved[key]?.value, attributes: {
      unit_of_measurement: saved[key]?.unit || sensor?.attributes?.unit_of_measurement,
    }};
  }
  metric(key, weight, saved) {
    const p = this.p,
      t = this.t,
      s = this.metricState(key, saved),
      n = numeric(s?.state);
    const pulse = key === "heart_rate",
      source =
        s?.attributes?.unit_of_measurement || (pulse ? "bpm" : this.unit);
    const share = fraction(n, source, weight, this.unit);
    const value = pulse || source === "%" ? n : mass(n, source, this.unit);
    const suffix = pulse ? esc(source) : source === "%" ? "%" : this.unit;
    const { note, bar } = band(this, p.ranges?.[key], share, " %");
    const [lo, hi] = p.ranges?.[key] || [];
    const boundary = share < lo ? lo : share > hi ? hi : null;
    const near = boundary !== null && Number(share.toFixed(1)) === boundary;
    const percent = near
      ? (share < lo ? "&lt; " : "&gt; ") + this.short(boundary)
      : this.num(share, 1);
    const ratio =
      source !== "%" && Number.isFinite(share) ? percent + " %" : "";
    const line =
      pulse || (!ratio && !note)
        ? ""
        : `<span class="fraction"><strong>${ratio}</strong><span>${note}</span></span>${bar}`;
    return `<button class="stat" data-entity="${p[key]}">${badge(key)}<span class="statBody"><span class="row"><span>${t[key]}</span><b>${source === "%" ? percent : this.num(value, pulse ? 0 : 2)} <small>${suffix}</small></b></span>${line}</span></button>`;
  }
  extra(key, now, saved) {
    const p = this.p,
      t = this.t,
      s = this.metricState(key, saved),
      n = numeric(s?.state),
      known = Number.isFinite(n);
    let note = "",
      bar = "",
      unit = "";
    if (key === "visceral_fat") {
      unit = esc(s?.attributes?.unit_of_measurement || t.index);
      ({ note, bar } = band(this, p.ranges?.[key], n));
    } else {
      const energy = key === "bmr",
        source = this.state(p.age_entity);
      const age = numeric(source?.attributes?.age ?? source?.state);
      const start = startOfPeriod(now, 14);
      const first = energy
        ? series(this.raw, p.bmr).find(
            (r) =>
              r.t >= start &&
              r.t <= now &&
              positive(numeric(r.s)) &&
              (!r.unit || r.unit === s?.attributes?.unit_of_measurement),
          )
        : null;
      const base = energy ? numeric(first?.s) : positive(age) ? age : p.age;
      unit = energy
        ? esc(s?.attributes?.unit_of_measurement || t.energy)
        : this.code !== "cs"
          ? t.years
          : n === 1
            ? t.year
            : n >= 2 && n <= 4
              ? t.fewYears
              : t.years;
      if (known && positive(base)) {
        const diff = n - base,
          span = Math.max(energy ? 200 : 10, Math.abs(diff));
        note =
          (energy
            ? t.since + " " + this.date(first.t)
            : t.ageLabel + " " + this.short(base)) +
          " · " +
          (diff > 0 ? "+" : "") +
          this.short(diff) +
          " " +
          (energy
            ? unit
            : this.code !== "cs"
              ? t.years
              : Math.abs(diff) === 1
                ? t.year
                : Math.abs(diff) >= 2 && Math.abs(diff) <= 4
                  ? t.fewYears
                  : t.years);
        bar = rail(
          energy ? "energy" : "age",
          50 + (50 * diff) / span,
          [50],
          [base - span, base, base + span].map((v) => this.short(v)),
        );
      }
    }
    return `<button class="metric" data-entity="${p[key]}"><span class="heading">${badge(key)}${t[key]}${icon("chevron-right")}</span><b>${this.num(n, key === "visceral_fat" ? 1 : 0)} <small>${unit}</small></b>${note ? `<span class="reference">${note}</span>${bar}` : ""}</button>`;
  }
  draw() {
    const cfg = this.config,
      p = this.p,
      t = this.t,
      now = Date.now();
    const s = this.state(p.weight),
      source = s?.attributes?.unit_of_measurement;
    const unit = (this.unit = unitFor(cfg.unit, source));
    const value = mass(numeric(s?.state), source, unit);
    const at = timestamp(
      p.measured_at ? this.state(p.measured_at)?.state : s?.last_changed,
    );
    const live =
      positive(value) && Number.isFinite(at) ? { v: value, t: at } : null;
    // The headline is independent of the selected chart period.
    const ledgerOnly = p.fromManager && !p.measured_at && this.ledger;
    const readings = mergeLedger(ledgerOnly ? [] : history(
      this.raw,
      p,
      source,
      unit,
      startOfPeriod(now, 30),
      now,
      live,
    ), this.ledger, (kg) => mass(kg, "kg", unit));
    const start = startOfPeriod(now, this.days);
    const visible = readings.filter((r) => r.t >= start);
    const points = visible.filter((r) => !r.excluded);
    // Never use a historical weight to calculate live body composition.
    const latest = readings.filter((r) => !r.excluded).at(-1);
    const matching = this.ledger?.rows.find(([epoch, , wall]) =>
      epoch * 1000 === at || timestamp(wall) === at);
    const liveAt = matching ? matching[0] * 1000 : at;
    const hideLive = ledgerOnly || this.ledger && (this.ledger.excluded.includes(liveAt / 1000) ||
      (latest && (!live || latest.t > liveAt)));
    const fallback = (hideLive || !positive(numeric(s?.state))) && latest;
    const headline = fallback ? fallback.v : hideLive ? NaN : value;
    const change = points.length > 1 ? points.at(-1).v - points[0].v : null;
    const stamp = fallback
      ? t.recorded + " · " + this.stamp(fallback.t)
      : hideLive ? t.noRecords
      : !s || s.state === "unavailable"
        ? t.missing
        : !positive(numeric(s.state))
          ? t.waiting
          : !positive(value)
            ? t.unsupported
            : !live
              ? t.missingTime
              : t.last + " · " + this.stamp(liveAt);
    const sync = timestamp(this.state(cfg.sync)?.state);
    const saved = fallback ? this.recordedDetails(fallback) : null;
    const stats = hideLive && !saved ? [] : ["heart_rate", ...parts].filter((k) => p[k]),
      cards = hideLive && !saved ? [] : extras.filter((k) => p[k]);
    const details = `<article class="details"><h2>${p.heart_rate && stats.length > 1 ? t.details : p.heart_rate ? t.heart_rate : t.composition}</h2><div class="stats">${stats.map((k) => this.metric(k, saved ? headline : value, saved)).join("")}</div></article>`;
    const log = `<article class="logs"><div class="top"><h2>${t.recent}</h2><button class="link" data-entity="${p.weight}">${t.history} ${icon("chevron-right")}</button></div>
 ${
   measurementLog(this, visible, t,
       (r) => withSeconds(this.stamp(r.t), r.t, this.ledger),
     (v) => this.num(v) + " " + unit, (v) => this.diff(v) + " " + unit,
     `<p class="stamp">${this.busy ? t.loading : this.error ? t.unavailable : t.noRecords}</p>`)
 }</article>`;
    const selected = this.shadowRoot.activeElement?.dataset;
    const scroll = this.shadowRoot.querySelector("nav")?.scrollLeft || 0;
    this.shadowRoot.innerHTML = `<style>${styles}</style><ha-card><main style="--tone:${p.color}">
 <header><div class="heading"><span class="device">${icon("scale-bathroom")}</span><div><h1>${esc(cfg.title || t.title)}</h1>
 ${Number.isFinite(sync) ? `<button class="sync" data-entity="${cfg.sync}">${t.sync} · ${this.stamp(sync)}</button>` : ""}</div></div>
 <div class="tools"><button data-reload="1" title="${t.reload}" aria-label="${t.reload}">${icon("refresh")}</button></div></header>
 <nav aria-label="${t.profiles}">${cfg.profiles.map((person, i) => `<button data-person="${i}" style="--c:${person.color}" aria-pressed="${i === this.who}" title="${esc(person.name)}"><i aria-hidden="true">${esc(Array.from(person.name)[0].toUpperCase())}</i><span>${esc(person.name)}</span></button>`).join("")}</nav>
 ${
   !p.weight
     ? `<article class="empty">${icon("scale-bathroom")}${t.configure}</article>`
     : `
 <div class="layout"><article class="graph">
 <div class="top"><h2>${t.weight}</h2><div class="period" role="group" aria-label="${t.days}">${periods.map((d) => `<button data-days="${d}" aria-pressed="${this.days === d}">${d === 1 ? t.today : d + " " + t.dayUnit}</button>`).join("")}</div></div>
 <div class="key"><button class="weight" data-entity="${p.weight}">${this.num(positive(headline) ? headline : NaN)} <small>${unit}</small></button>
 ${change === null ? "" : `<span class="pill" title="${t.delta}">${icon(Math.abs(change) < 0.005 ? "trending-neutral" : change > 0 ? "trending-up" : "trending-down")}${this.diff(change)} ${unit}</span>`}</div>
 <div class="stamp">${stamp}</div>${chart(this, points)}
 ${this.error ? `<button class="link" data-reload="1">${t.unavailable} · ${t.retry}</button>` : ""}
 </article>${stats.length ? details : log}</div>
 ${cards.length ? `<section class="metabolism" aria-label="${t.metabolism}">${cards.map((k) => this.extra(k, now, saved)).join("")}</section>` : ""}
 ${Object.keys(p.ranges || {}).some((k) => p[k]) ? `<div class="legend">${icon("information-outline")}${t.legend}</div>` : ""}
 ${stats.length ? log : ""}`
 }
 </main></ha-card>`;
    this.shadowRoot.querySelector("nav").scrollLeft = scroll;
    for (const key of ["person", "days"])
      if (selected?.[key] != null)
        this.shadowRoot
          .querySelector(`[data-${key}="${selected[key]}"]`)
          ?.focus({ preventScroll: true });
    wirePlot(this);
  }
}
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
})();
