import { readFileSync, existsSync, mkdtempSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";

const required = [
  "index.html",
  "survival/index.html",
  "ashen-cathedral/index.html",
  "black-mesa/index.html",
  "tests/black-mesa-smoke.mjs",
  ".github/workflows/pages.yml",
  ".github/workflows/atlas-agent-check.yml",
  "README.md",
  "ATLAS_AGENT.md"
];

let failed = false;
for (const file of required) {
  if (existsSync(file)) console.log("PASS required file: " + file);
  else {
    console.error("FAIL missing required file: " + file);
    failed = true;
  }
}

if (existsSync("index.html")) {
  const html = readFileSync("index.html", "utf8");
  const checks = [
    ["HTML document declaration", html.toLowerCase().includes("<!doctype html>")],
    ["mobile viewport", html.includes('name="viewport"')],
    ["map container", html.includes('id="map"')],
    ["USGS earthquake feed", html.includes("earthquake.usgs.gov/earthquakes/feed")],
    ["3D globe engine", html.includes("Globe()(document.getElementById")],
    ["full Earth texture", html.includes("earth-blue-marble.jpg")],
    ["automatic globe rotation disabled by default", html.includes("controls.autoRotate=false")],
    ["language selector", html.includes('id="langSelect"')],
    ["major language translations", ["zh","en","es","fr","pt","ru","ar","ja","ko","hi"].every(code => html.includes(code+":{"))],
    ["language preference persistence", html.includes("localStorage.setItem('atlas-language'")],
    ["right-to-left Arabic support", html.includes("document.documentElement.dir=rtl?'rtl':'ltr'")],
    ["globe event markers", html.includes("globe.pointsData(pts)")],
    ["responsive globe resize handling", html.includes("globe.width(e.clientWidth).height(e.clientHeight)")],
    ["NASA EONET natural events feed", html.includes("eonet.gsfc.nasa.gov/api/v3/events")],
    ["NOAA weather alerts feed", html.includes("api.weather.gov/alerts/active")],
    ["GDELT global news feed", html.includes("api.gdeltproject.org/api/v2/doc/doc")],
    ["global submarine cable ArcGIS feed", html.includes("Global_Submarine_Cable_Map/FeatureServer/1/query")],
    ["global news layer toggle", html.includes('data-layer="news"')],
    ["submarine cable layer toggle", html.includes('data-layer="cables"')],
    ["NASA GIBS satellite imagery layer", html.includes('data-layer="satellite"') && html.includes("gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi")],
    ["satellite imagery response validation and fallback dates", html.includes("blob.size<10000") && html.includes("back<=5")],
    ["calculated day/night terminator", html.includes("function buildDayNightBoundary") && html.includes('data-layer="daynight"')],
    ["new layer labels translated into ten languages", ["zh","en","es","fr","pt","ru","ar","ja","ko","hi"].every(code => new RegExp(code+":\\{[^}]*satellite:").test(html))],
    ["GDELT article date parsing and source attribution", html.includes("function parseGdeltDate") && html.includes("not independent verification")],
    ["submarine cable and day/night path rendering", html.includes("enabled.cables?cablePaths:[]") && html.includes("buildDayNightBoundary()")],
    ["six independent data-source status indicators", html.includes('id="gdeltStatus"') && html.includes('id="cablesStatus"') && html.includes('id="cctvStatus"') && html.includes("n+'/6'")],
    ["MassDOT public CCTV inventory endpoint", html.includes("gisstg.massdot.state.ma.us/arcgis/rest/services/Assets/CCTV/MapServer/0/query")],
    ["Singapore public traffic snapshot API", html.includes("api.data.gov.sg/v1/transport/traffic-images")],
    ["Finland Fintraffic public weather-camera API", html.includes("tie.digitraffic.fi/api/weathercam/v1/stations")],
    ["London TfL JamCam public API", html.includes("api.tfl.gov.uk/Place/Type/JamCam")],
    ["camera image host allowlist", html.includes("function allowedCameraImage") && html.includes("weathercam\\.digitraffic\\.fi") && html.includes("jamcams\\.tfl\\.gov\\.uk")],
    ["London short-clip host validation and player", html.includes("function allowedCameraVideo") && html.includes("<video controls playsinline")],
    ["Finland camera presets restricted to public collection", html.includes("preset.inCollection!==true")],
    ["non-viewable MassDOT inventory hidden from camera map", html.includes("filter(c=>!c.inventoryOnly)")],
    ["Singapore camera image URL validation", html.includes("images\\.data\\.gov\\.sg")],
    ["Singapore camera snapshots refresh every 60 seconds", html.includes("if(enabled.cctv)loadCameras()") && html.includes("},60000)")],
    ["open camera preview refreshes with the latest image", html.includes("if(selectedCameraId){const selected=data.cctv.find")],
    ["public CCTV map layer and camera detail", html.includes('data-layer="cctv"') && html.includes("function openCameraDetail") && html.includes("function loadCameras")],
    ["CCTV snapshots and short clips are distinguished from continuous live video", html.includes("not uninterrupted live video") && html.includes("Public snapshot")],
    ["CCTV inventory loads only when requested", !html.includes("['cctv',loadCameras,'cctvStatus']")],
    ["five-minute data refresh and day/night refresh", html.includes("setInterval(()=>{loadAll();if(enabled.daynight)renderGlobe()},300000)")],
    ["interactive layer controls", html.includes('data-layer="nasa"')],
    ["world map fit control", html.includes('id="fitBtn"')],
    ["map fullscreen control", html.includes('id="fullBtn"')],
    ["safe rendering of public data", html.includes("const esc=")],
    ["network error handling", html.includes("catch(e)")],
    ["data coverage disclaimer", html.includes("暂无军事或冲突实时核验数据")]
  ];

  for (const [label, passed] of checks) {
    if (passed) console.log("PASS " + label);
    else {
      console.error("FAIL " + label);
      failed = true;
    }
  }

  if (html.includes("http://")) {
    console.error("FAIL insecure HTTP URL found; use HTTPS");
    failed = true;
  } else console.log("PASS all page URLs use HTTPS");

  const scripts = [];
  let remainder = html;
  while (remainder.includes("<script")) {
    const start = remainder.indexOf("<script");
    const openEnd = remainder.indexOf(">", start);
    const closeStart = remainder.indexOf("</script>", openEnd);
    if (openEnd < 0 || closeStart < 0) break;
    const source = remainder.slice(openEnd + 1, closeStart).trim();
    if (source) scripts.push(source);
    remainder = remainder.slice(closeStart + 9);
  }

  if (scripts.length === 0) {
    console.error("FAIL no inline JavaScript found");
    failed = true;
  } else {
    const dir = mkdtempSync(join(tmpdir(), "atlas-agent-"));
    try {
      scripts.forEach((source, index) => {
        const file = join(dir, "inline-" + (index + 1) + ".js");
        writeFileSync(file, source, "utf8");
        const result = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
        if (result.status === 0) console.log("PASS inline JavaScript syntax #" + (index + 1));
        else {
          console.error("FAIL inline JavaScript syntax #" + (index + 1));
          console.error(result.stderr || result.stdout);
          failed = true;
        }
      });
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }
}

if (existsSync("survival/index.html")) {
  const html = readFileSync("survival/index.html", "utf8");
  const limbInit = html.indexOf("g.userData.limbs={};");
  const limbFunction = html.indexOf("function buildHumanBody(g,infected=false,runner=false){");
  const limbUse = html.indexOf("g.userData.limbs", limbInit + 1);
  const checks = [
    ["survival game HTML document", html.toLowerCase().includes("<!doctype html>")],
    ["mobile viewport configured", html.includes('name="viewport"')],
    ["Three.js primary and fallback CDN", html.includes("cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js") && html.includes("unpkg.com/three@0.161.0/build/three.module.js")],
    ["startup error message handler", html.includes("function ashlandsShowError(message)")],
    ["start button waits for scene readiness", html.includes("if(window.__ashlandsReady){started=true")],
    ["articulated limbs initialized before use", limbInit > limbFunction && limbInit < limbUse],
    ["building and vehicle collision meshes", html.includes("function addSolidCollider(parent,w,d,height=12)") && html.includes("g.userData.collider=addSolidCollider")],
    ["mobile joystick pointer controls", html.includes("joy.setPointerCapture(e.pointerId)")],
    ["game animation loop", html.includes("function animate(now)") && html.includes("renderer.render(scene,camera)")],
  ];
  for (const [label, passed] of checks) {
    if (passed) console.log("PASS game " + label);
    else {
      console.error("FAIL game " + label);
      failed = true;
    }
  }

  const scripts = [];
  let remainder = html;
  while (remainder.includes("<script")) {
    const start = remainder.indexOf("<script");
    const openEnd = remainder.indexOf(">", start);
    const closeStart = remainder.indexOf("</script>", openEnd);
    if (openEnd < 0 || closeStart < 0) break;
    const source = remainder.slice(openEnd + 1, closeStart).trim();
    const scriptTag = remainder.slice(start, openEnd);
    if (source && !scriptTag.includes('type="importmap"')) scripts.push(source);
    remainder = remainder.slice(closeStart + 9);
  }
  if (scripts.length === 0) {
    console.error("FAIL game JavaScript scripts found");
    failed = true;
  } else {
    scripts.forEach((source, index) => {
      const result = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: source, encoding: "utf8" });
      if (result.status === 0) console.log("PASS game JavaScript syntax #" + (index + 1));
      else {
        console.error("FAIL game JavaScript syntax #" + (index + 1));
        console.error(result.stderr || result.stdout);
        failed = true;
      }
    });
  }
}


if (existsSync("black-mesa/index.html")) {
  const html = readFileSync("black-mesa/index.html", "utf8");
  const checks = [
    ["Black Mesa HTML document", html.toLowerCase().includes("<!doctype html>")],
    ["mobile viewport and touch layout", html.includes("user-scalable=no") && html.includes('id="stick"')],
    ["Three.js CDN fallback", html.includes("cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js") && html.includes("unpkg.com/three@0.161.0/build/three.module.js")],
    ["startup readiness gate", html.includes("window.__blackMesaReady=true")],
    ["touch fire, reload, jump and interaction controls", ["id=\"fire\"","id=\"reload\"","id=\"jump\"","id=\"use\""].every(x => html.includes(x))],
    ["mobile joystick pointer controls", html.includes("setPointerCapture(stickId)")],
    ["combat and ammo logic", html.includes("function shoot()") && html.includes("player.ammo--")],
    ["collision and enemy update loop", html.includes("function blocked(x,z)") && html.includes("function update(dt,t)")],
    ["original game content disclaimer", html.includes("不包含 Valve 原版游戏素材")],
    ["Three.js import map for GLTF addons", html.includes('type="importmap"') && html.includes('"three":"https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js"')],
    ["high-detail rigged zombie GLB assets", html.includes("loadZombieModels") && ["zombie-walker.glb","zombie-runner.glb","zombie-soldier.glb","zombie-rotten.glb"].every(name => html.includes(name))],
    ["environment GLTF assets", html.includes("loadEnvironmentModels") && html.includes("Vehicle_Pickup_Armored.gltf") && html.includes("Container_Green.gltf")],
    ["enemy animation state machine", html.includes("function playEnemyAnimation") && html.includes("new THREE.AnimationMixer(model)")],
     ["high-detail skinned character rendering and adaptive mobile quality", html.includes("model.traverse(o=>") && html.includes("navigator.deviceMemory") && html.includes("PCFSoftShadowMap")],
  ];
  for (const [label, passed] of checks) {
    if (passed) console.log("PASS Black Mesa " + label);
    else { console.error("FAIL Black Mesa " + label); failed = true; }
  }
  const scripts = [];
  let remainder = html;
  while (remainder.includes("<script")) {
    const start = remainder.indexOf("<script");
    const openEnd = remainder.indexOf(">", start);
    const closeStart = remainder.indexOf("</script>", openEnd);
    if (openEnd < 0 || closeStart < 0) break;
    const source = remainder.slice(openEnd + 1, closeStart).trim();
    const scriptTag = remainder.slice(start, openEnd);
    if (source && !scriptTag.includes('type="importmap"')) scripts.push(source);
    remainder = remainder.slice(closeStart + 9);
  }
  scripts.forEach((source, index) => {
    const result = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: source, encoding: "utf8" });
    if (result.status === 0) console.log("PASS Black Mesa JavaScript syntax #" + (index + 1));
    else { console.error("FAIL Black Mesa JavaScript syntax #" + (index + 1)); console.error(result.stderr || result.stdout); failed = true; }
  });
}


if (existsSync("ashen-cathedral/index.html")) {
  const html = readFileSync("ashen-cathedral/index.html", "utf8");
  const checks = [
    ["Ashen Cathedral HTML document", html.toLowerCase().includes("<!doctype html>")],
    ["mobile viewport and touch controls", html.includes("user-scalable=no") && html.includes('id="stick"')],
    ["Three.js import map", html.includes('type="importmap"') && html.includes('"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js"')],
    ["procedural cathedral environment", html.includes("function makeWorld()") && html.includes("function statue(") && html.includes("function column(")],
    ["procedural animated knight and cape", html.includes("function makeKnight()") && html.includes("cloak.geometry.attributes.position.needsUpdate=true")],
    ["procedural animated water shader", html.includes("function makeWater()") && html.includes("fresnel") && html.includes("ripple")],
    ["layered animated fog volumes", html.includes("function makeFog()") && html.includes("fogMats.forEach")],
    ["Gothic rose window and buttresses", html.includes("Rose window") && html.includes("buttress")],
    ["enemy telegraph attacks and dodge invulnerability", html.includes("e.windup=.72") && html.includes("invulnerable=.46") && html.includes("完美闪避")],
    ["three-stage combo and directional hit detection", html.includes("combo=(comboWindow>0") && html.includes("facing.dot(delta.clone().normalize())")],
    ["target health HUD and debug smoke-test hook", html.includes('id="targetbar"') && html.includes("window.__ashenDebug")],
    ["third-person movement and combat", html.includes("function update(dt)") && html.includes("function attack()") && html.includes("function dodge()")],
    ["mobile joystick pointer capture", html.includes("stick.setPointerCapture(e.pointerId)")],
    ["scene readiness gate", html.includes("window.__ashenReady=true")],
  ];
  for (const [label, passed] of checks) {
    if (passed) console.log("PASS Ashen Cathedral " + label);
    else { console.error("FAIL Ashen Cathedral " + label); failed = true; }
  }
  const scripts = [];
  let remainder = html;
  while (remainder.includes("<script")) {
    const start = remainder.indexOf("<script");
    const openEnd = remainder.indexOf(">", start);
    const closeStart = remainder.indexOf("</script>", openEnd);
    if (openEnd < 0 || closeStart < 0) break;
    const source = remainder.slice(openEnd + 1, closeStart).trim();
    const tag = remainder.slice(start, openEnd);
    if (source && !tag.includes('type="importmap"')) scripts.push(source);
    remainder = remainder.slice(closeStart + 9);
  }
  if (!scripts.length) { console.error("FAIL Ashen Cathedral JavaScript module found"); failed = true; }
  scripts.forEach((source, index) => {
    const result = spawnSync(process.execPath, ["--input-type=module", "--check"], { input: source, encoding: "utf8" });
    if (result.status === 0) console.log("PASS Ashen Cathedral JavaScript syntax #" + (index + 1));
    else { console.error("FAIL Ashen Cathedral JavaScript syntax #" + (index + 1)); console.error(result.stderr || result.stdout); failed = true; }
  });
}

if (failed) {
  console.error("Atlas Agent validation failed.");
  process.exit(1);
}
console.log("Atlas Agent validation completed successfully.");
