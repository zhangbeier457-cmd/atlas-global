import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const required = [
  "index.html",
  ".github/workflows/pages.yml",
  ".github/workflows/atlas-agent-check.yml",
  "README.md",
  "ATLAS_AGENT.md"
];

let failed = false;
for (const file of required) {
  if (existsSync(file)) console.log(`PASS required file: ${file}`);
  else {
    console.error(`FAIL missing required file: ${file}`);
    failed = true;
  }
}

if (existsSync("index.html")) {
  const html = readFileSync("index.html", "utf8");
  const checks = [
    ["HTML document declaration", /<!doctype html>/i],
    ["mobile viewport", /name="viewport"/i],
    ["map container", /id="map"/],
    ["Leaflet map initialization", /L\.map\(['"]map['"]/],
    ["USGS public earthquake feed", /earthquake\.usgs\.gov\/earthquakes\/feed/],
    ["five-minute automatic refresh", /setInterval\(load,\s*300000\)/],
    ["NASA natural events layer", /eonet\\.gsfc\\.nasa\\.gov\\/api\\/v3\\/events/],\n    ["NOAA weather alerts layer", /api\\.weather\\.gov\\/alerts\\/active/],\n    ["layer visibility controls", /data-layer="nasa"/],\n    ["world map fit control", /id="fitBtn"/],\n    ["map fullscreen control", /id="fullBtn"/],\n    ["responsive map resize handling", /invalidateSize/],
    ["safe rendering of public data", /const esc\s*=/],
    ["network error handling", /catch\(e\)/],
    ["non-emergency disclaimer", /非应急预警系统/]
  ];

  for (const [label, pattern] of checks) {
    if (pattern.test(html)) console.log(`PASS ${label}`);
    else {
      console.error(`FAIL ${label}`);
      failed = true;
    }
  }

  if (/http:\/\//i.test(html)) {
    console.error("FAIL insecure HTTP URL found; use HTTPS");
    failed = true;
  } else console.log("PASS all page URLs use HTTPS");

  const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
    .map(match => match[1].trim())
    .filter(Boolean);

  if (scripts.length === 0) {
    console.error("FAIL no inline JavaScript found");
    failed = true;
  } else {
    const dir = mkdtempSync(join(tmpdir(), "atlas-agent-"));
    try {
      scripts.forEach((source, index) => {
        const file = join(dir, `inline-${index + 1}.js`);
        writeFileSync(file, source, "utf8");
        const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
        if (result.status === 0) console.log(`PASS inline JavaScript syntax #${index + 1}`);
        else {
          console.error(`FAIL inline JavaScript syntax #${index + 1}`);
          console.error(result.stderr || result.stdout);
          failed = true;
        }
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
}

if (failed) {
  console.error("Atlas Agent validation failed.");
  process.exit(1);
}
console.log("Atlas Agent validation completed successfully.");
