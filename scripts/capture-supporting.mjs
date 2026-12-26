import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const base = process.env.ORINDLE_BASE_URL ?? "http://127.0.0.1:3000";
const output = "artifacts/supporting";
const routes = ["/pricing", "/about", "/contact", "/faq", "/guides", "/guides/first-product-launch", "/privacy", "/terms", "/cookies", "/refunds", "/newsletter/unsubscribe", "/founders/tejas"];
const axePath = process.env.AXE_SOURCE;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined, headless: true, args: ["--no-sandbox", "--disable-dev-shm-usage"] });
const captures = [], scans = [];
try {
  for (const [name,width,height] of [["desktop",1440,1000],["tablet",768,1024],["mobile",390,844],["small-mobile",320,720]]) {
    const context = await browser.newContext({ viewport:{width,height}, deviceScaleFactor:1, reducedMotion:"reduce" });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    for (const route of name === "small-mobile" ? ["/pricing","/contact","/faq"] : routes) {
      const response = await page.goto(`${base}${route}`, {waitUntil:"networkidle"});
      await page.getByRole("heading",{level:1}).waitFor();
      await page.evaluate(() => document.fonts.ready);
      const slug = route.slice(1).replaceAll("/","-");
      const path = `${output}/${slug}-${name}.png`;
      await page.screenshot({path,fullPage:process.env.CAPTURE_FULL_PAGE === "true",animations:"disabled"});
      captures.push({route,name,path,status:response?.status(),width,height,overflow:await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),title:await page.title(),errors:[...errors]});
      if (axePath && (name === "desktop" || name === "mobile")) {
        await page.addScriptTag({path:axePath});
        const result = await page.evaluate(async () => window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21aa"]}}));
        scans.push({route,name,violations:result.violations.map(item => ({id:item.id,impact:item.impact,description:item.description,nodes:item.nodes.map(node=>({target:node.target,summary:node.failureSummary}))})),passes:result.passes.length});
      }
      if (route === "/faq" && name === "desktop") {
        await page.getByRole("button",{name:"Is it free to submit a product?"}).click();
        await page.screenshot({path:`${output}/faq-open-desktop.png`,fullPage:process.env.CAPTURE_FULL_PAGE === "true",animations:"disabled"});
      }
      if (route === "/contact" && name === "mobile") {
        await page.getByRole("button",{name:"Send message"}).click();
        await page.screenshot({path:`${output}/contact-validation-mobile.png`,fullPage:process.env.CAPTURE_FULL_PAGE === "true",animations:"disabled"});
      }
    }
    if (name === "desktop" || name === "mobile") {
      await page.goto(`${base}/`,{waitUntil:"networkidle"});
      await page.locator(".founder-intro").scrollIntoViewIfNeeded();
      await page.locator(".founder-intro").screenshot({path:`${output}/founder-home-${name}.png`,animations:"disabled"});
      const response = await page.goto(`${base}/not-a-real-route`,{waitUntil:"networkidle"});
      await page.getByRole("heading",{level:1}).waitFor();
      await page.screenshot({path:`${output}/not-found-${name}.png`,fullPage:process.env.CAPTURE_FULL_PAGE === "true",animations:"disabled"});
      captures.push({route:"/not-a-real-route",name,path:`${output}/not-found-${name}.png`,status:response?.status(),width,height,overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),errors:[...errors]});
    }
    await context.close();
  }
} finally { await browser.close(); }
await writeFile(`${output}/captures.json`,JSON.stringify(captures,null,2));
if (axePath) await writeFile(`${output}/axe.json`,JSON.stringify(scans,null,2));
console.log(JSON.stringify({captures:captures.length,scans:scans.length,violations:scans.reduce((total,scan)=>total+scan.violations.length,0)},null,2));
