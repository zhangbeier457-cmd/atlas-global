import { chromium } from "playwright";
const browser = await chromium.launch({headless:true,args:["--no-sandbox","--enable-webgl","--ignore-gpu-blocklist","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
try {
  const page = await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1});
  const errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.goto("http://127.0.0.1:8765/black-mesa/?smoke=1",{waitUntil:"domcontentloaded",timeout:30000});
  await page.waitForFunction(()=>window.__blackMesaReady===true,null,{timeout:60000});
  const canvas=page.locator("#view canvas");
  const size=await canvas.evaluate(n=>({w:n.width,h:n.height}));
  if(size.w<100||size.h<100)throw new Error("3D canvas size invalid");
  await page.locator("#startBtn").click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#start")).display==="none",null,{timeout:5000});
  const before=await page.locator("#ammoText").textContent();
  await page.locator("#fire").dispatchEvent("pointerdown",{pointerId:1,pointerType:"touch",clientX:340,clientY:740});
  await page.waitForTimeout(300);
  const after=await page.locator("#ammoText").textContent();
  if(before===after)throw new Error("Fire control did not consume ammunition");
  const stick=await page.locator("#stick").boundingBox();
  if(!stick)throw new Error("Touch joystick missing");
  await page.locator("#stick").dispatchEvent("pointerdown",{pointerId:2,pointerType:"touch",clientX:stick.x+stick.width/2,clientY:stick.y+stick.height/2});
  await page.locator("#stick").dispatchEvent("pointermove",{pointerId:2,pointerType:"touch",clientX:stick.x+stick.width/2+25,clientY:stick.y+stick.height/2});
  await page.locator("#stick").dispatchEvent("pointerup",{pointerId:2,pointerType:"touch",clientX:stick.x+stick.width/2+25,clientY:stick.y+stick.height/2});
  if(errors.length)throw new Error("Browser errors: "+errors.join(" | "));
  console.log("PASS: Black Mesa scene rendered; start, fire/ammo, and touch joystick passed.");
} finally { await browser.close(); }
