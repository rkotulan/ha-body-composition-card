import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const read = (file) =>
  readFileSync(file, "utf8").replaceAll("\r\n", "\n").trim();
const version = JSON.parse(read("package.json")).version;
const js = (file) => read("src/" + file + ".js").replace(/^export /gm, "");
const languages = Object.fromEntries(
  ["en", "cs"].map((code) => [code, JSON.parse(read("src/" + code + ".json"))]),
);
const lines = [
  "// Body Composition Card v" +
    version +
    " | MIT | github.com/rkotulan/ha-body-composition-card",
  '(() => { "use strict";',
  'const tag = "body-composition-card"; if(customElements.get(tag))return;',
  "const languages = " + JSON.stringify(languages) + ";",
  "const styles = " + JSON.stringify(read("src/card.css")) + ";",
  "const editorStyles = " + JSON.stringify(read("src/editor.css")) + ";",
  js("core"),
  js("ledger"),
  js("chart"),
  js("card"),
  js("editor"),
  "})();",
  "",
];
mkdirSync("dist", { recursive: true });
writeFileSync("dist/ha-body-composition-card.js", lines.join("\n"));
