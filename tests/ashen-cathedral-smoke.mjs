import { chromium } from "playwright";

const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox", "--enable-webgl", "--ignore-gpu-blocklist", "--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"]
});

try {
  const page = await browser.newPage({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("http://127.0.0.1:8765/ashen-cathedral/?smoke=1", { waitUntil: "domcontentloaded", timeout: 30000 });
  await page.waitForFunction(() => window.__ashenReady === true, null, { timeout: 60000 });
  const canvas = page.locator("#stage canvas").first();
  const info = await canvas.evaluate(node => ({ width: node.width, height: node.height }));
  if (info.width < 100 || info.height < 100) throw new Error("Ashen Cathedral WebGL canvas is not usable");
  await page.locator("#startbtn").click();
  await page.waitForFunction(() => getComputedStyle(document.querySelector("#intro")).display === "none");
  const before = await page.evaluate(() => window.__ashenDebug());
  const stick = await page.locator("#stick").boundingBox();
  if (!stick) throw new Error("Mobile joystick is not visible");
  const x = stick.x + stick.width / 2, y = stick.y + stick.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 25, y, { steps: 4 });
  await page.waitForTimeout(500);
  await page.mouse.up();
  const afterMove = await page.evaluate(() => window.__ashenDebug());
  if (Math.abs(afterMove.x-before.x)+Math.abs(afterMove.z-before.z) < 0.15) throw new Error("Mobile joystick did not move the knight");
  await page.locator("#attack").dispatchEvent("pointerdown", { pointerId: 1, pointerType: "touch", isPrimary: true });
  await page.locator("#dodge").dispatchEvent("pointerdown", { pointerId: 2, pointerType: "touch", isPrimary: true });
  await page.locator("#lock").click();
  const combat = await page.evaluate(() => window.__ashenDebug());
  if (combat.stamina >= afterMove.stamina) throw new Error("Attack/dodge did not consume stamina");
  if (errors.length) throw new Error("Ashen Cathedral runtime errors: " + errors.join(" | "));
  console.log("PASS: Ashen Cathedral scene, WebGL canvas, start flow, mobile movement, combo attack, dodge stamina and target lock.");
} finally {
  await browser.close();
}
