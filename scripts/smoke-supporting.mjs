import { chromium } from "@playwright/test";
import { mkdir, writeFile } from "node:fs/promises";

const targets = [
  {name:"production",base:process.env.ORINDLE_PRODUCTION_URL ?? "http://127.0.0.1:3000",prefix:""},
  {name:"pages",base:process.env.ORINDLE_PAGES_URL ?? "http://127.0.0.1:4173",prefix:"/orindlecom"},
];
const routes = ["/pricing","/about","/contact","/faq","/guides","/guides/first-product-launch","/privacy","/terms","/cookies","/refunds","/newsletter/unsubscribe","/founders/tejas"];
const output = "artifacts/supporting";
await mkdir(output,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const results = [];
try {
  for (const target of targets) {
    const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:"reduce"});
    const page = await context.newPage(); const errors=[]; page.on("pageerror",error=>errors.push(error.message));
    const url = route => `${target.base}${target.prefix}${route}${target.prefix ? "/" : ""}`;
    for (const route of routes) {
      const response = await page.goto(url(route),{waitUntil:"networkidle"}); await page.getByRole("heading",{level:1}).waitFor();
      const result={target:target.name,route,status:response?.status(),h1:await page.getByRole("heading",{level:1}).count(),spotlight:await page.locator("[data-placement='spotlight']").count(),overflow:await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),errors:[...errors]};
      if(result.status!==200 || result.h1!==1 || result.spotlight || result.overflow || result.errors.length) throw new Error(JSON.stringify(result));
      results.push(result);
    }
    await page.goto(url("/founders/tejas"),{waitUntil:"networkidle"});
    const photo=page.locator(".founder-avatar img"); await photo.waitFor(); if(!(await photo.getAttribute("src"))?.includes("tejas.webp") || !(await photo.evaluate(image=>image.naturalWidth))) throw new Error(`${target.name}: founder portrait missing`);
    await page.goto(url("/faq"),{waitUntil:"networkidle"}); const question=page.getByRole("button",{name:"Is it free to submit a product?"}); await question.click(); if(await question.getAttribute("aria-expanded")!=="true") throw new Error(`${target.name}: FAQ did not expand`);
    await page.goto(`${url("/newsletter/unsubscribe")}?token=opaque_token_for_smoke_123`,{waitUntil:"networkidle"}); const button=page.getByRole("button",{name:"Unsubscribe"}); await button.waitFor(); if(await button.isDisabled()) throw new Error(`${target.name}: token not hydrated`); await button.click(); await page.locator(".contact-feedback").waitFor(); if(!(await page.locator(".contact-feedback").textContent())?.includes("No subscription change was made")) throw new Error(`${target.name}: unsubscribe falsely confirmed`);
    const sitemap=await page.request.get(`${target.base}${target.prefix}/sitemap.xml`); const text=await sitemap.text(); if(sitemap.status()!==200 || !text.includes("/about") || !text.includes("/faq") || text.includes("newsletter/unsubscribe")) throw new Error(`${target.name}: sitemap mismatch`);
    const missing=await page.goto(url("/not-a-real-route"),{waitUntil:"networkidle"}); if(missing?.status()!==404) throw new Error(`${target.name}: missing route returned ${missing?.status()}`);
    await context.close();
  }
} finally { await browser.close(); }
await writeFile(`${output}/production-smoke.json`,JSON.stringify(results,null,2));
console.log(JSON.stringify({checks:results.length,targets:targets.map(target=>target.name)},null,2));
