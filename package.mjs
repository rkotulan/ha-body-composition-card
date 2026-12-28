// Package the committed bundle that the build and browser checks verified.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const read = (file) => execFileSync("git", ["show", "HEAD:" + file]);
const { version } = JSON.parse(read("package.json"));
const { filename } = JSON.parse(read("hacs.json"));
if (filename !== "ha-body-composition-card.js") throw Error("Unexpected HACS filename");
if (process.env.GITHUB_REF_TYPE === "tag" && process.env.GITHUB_REF_NAME !== "v" + version)
  throw Error("Expected tag v" + version);
const bundle = read("dist/" + filename);
if (!bundle.toString().startsWith("// Body Composition Card v" + version + " |"))
  throw Error("Bundle version does not match package.json");

const output = process.argv[2];
mkdirSync(output);
writeFileSync(join(output, filename), bundle);
const digest = createHash("sha256").update(bundle).digest("hex");
writeFileSync(join(output, "SHA256SUMS.txt"), digest + "  " + filename + "\n");
