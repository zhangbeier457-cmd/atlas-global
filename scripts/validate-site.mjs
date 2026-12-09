import { readFileSync, existsSync } from "node:fs";

const required = [
  "index.html",
  ".github/workflows/pages.yml",
  "README.md"
];

let failed = false;
for (const file of required) {
  if (!existsSync(file)) {
    console.error(`FAIL missing required file: ${file}`);
    failed = true;
  } else {
    console.log(`PASS required file: ${file}`);
  }
}

if (existsSync("index.html")) {
  const html = readFileSync("index.html", "utf8");
  const checks = [
    ["HTML document declaration", /<!doctype html>/i],
    ["viewport for mobile devices", /name="viewport"/i],
    ["map container", /id="map"/],
    ["USGS public earthquake feed", /earthquake\.usgs\.gov\/earthquakes\/feed/],
    ["automatic refresh", /setInterval\(load,\s*300000\)/],
    ["source limitation notice", /非应急预警系统/]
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
  } else {
    console.log("PASS no insecure HTTP URLs");
  }
}

if (failed) process.exit(1);
console.log("Atlas Agent validation completed successfully.");
