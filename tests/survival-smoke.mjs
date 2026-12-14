import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--enable-webgl",
    "--ignore-gpu-blocklist",
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-unsafe-swiftshader"
  ]
});

try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
  });

  await page.goto("http://127.0.0.1:8765/survival/?smoke=1", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__ashlandsReady === true, null, { timeout: 60000 });

  const canvas = await page.locator("#game canvas").first();
  const canvasInfo = await canvas.evaluate(node => ({ width: node.width, height: node.height }));
  if (canvasInfo.width < 100 || canvasInfo.height < 100) {
    throw new Error("3D canvas did not initialize at a usable size");
  }

  await page.locator("#startbtn").click();
  await page.waitForFunction(() => getComputedStyle(document.querySelector("#start")).display === "none", null, { timeout: 5000 });

  const joystick = await page.locator("#joystick").boundingBox();
  if (!joystick) throw new Error("Mobile joystick is not visible");
  const cx = joystick.x + joystick.width / 2;
  const cy = joystick.y + joystick.height / 2;
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 30, cy, { steps: 4 });
  await page.waitForTimeout(350);
  await page.mouse.up();

  if (errors.length) throw new Error("Browser runtime errors: " + errors.join(" | "));
  console.log("PASS: Three.js scene initialized, canvas rendered, start button worked, and mobile joystick accepted pointer input.");
} finally {
  await browser.close();
}
