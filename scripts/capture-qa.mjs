import { mkdir, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const { categories } = require("../apps/web/lib/config.ts");
const { guides } = require("../apps/web/content/guides.ts");
const base = process.env.QA_BASE_URL || "http://127.0.0.1:3000";
const out = "artifacts/visual";
const results = "artifacts/test-results";
const viewports = [[390,844],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const routes = [
  ["home","/"],["launches","/launches"],["leaderboards","/leaderboards"],["submit","/submit"],["category","/categories/ai-coding"],["categories","/categories"],
  ...categories.filter(category=>category.slug!=="ai-coding").map(category=>[`category-${category.slug}`,`/categories/${category.slug}`]),
  ["founders","/founders"],["founder-tejas","/founders/tejas"],["guides","/guides"],["guide-detail","/guides/first-product-launch"],
  ...guides.filter(guide=>guide.slug!=="first-product-launch").map(guide=>[`guide-${guide.slug}`,`/guides/${guide.slug}`]),
  ["advertise","/advertise"],["advertise-sidebar","/advertise/sidebar"],["advertise-spotlight","/advertise/spotlight"],
  ["pricing","/pricing"],["about","/about"],["contact","/contact"],["faq","/faq"],["privacy","/privacy"],["terms","/terms"],["cookies","/cookies"],["refunds","/refunds"],["unsubscribe","/newsletter/unsubscribe"],
  ["login","/login"],["signup","/signup"],["forgot-password","/forgot-password"],["reset-password","/reset-password"],["verify-email","/verify-email"],["auth-callback","/auth/callback"],
  ["book-sidebar","/book/sidebar"],["book-spotlight","/book/spotlight"],["book-success","/book/success"],["book-cancel","/book/cancel"],
  ["dashboard","/dashboard"],["dashboard-products","/dashboard/products"],["dashboard-product-new","/dashboard/products/new"],["dashboard-profile","/dashboard/profile"],["dashboard-saved","/dashboard/saved"],["dashboard-bookings","/dashboard/bookings"],["dashboard-advertisements","/dashboard/advertisements"],["dashboard-analytics","/dashboard/analytics"],["dashboard-settings","/dashboard/settings"],["dashboard-notifications","/dashboard/notifications"],
  ["admin","/admin"],["admin-products","/admin/products"],["admin-advertisements","/admin/advertisements"],["admin-campaigns","/admin/campaigns"],["admin-bookings","/admin/bookings"],["admin-orders","/admin/orders"],["admin-subscriptions","/admin/subscriptions"],["admin-users","/admin/users"],["admin-reports","/admin/reports"],["admin-crawls","/admin/crawls"],["admin-seo","/admin/seo"],["admin-settings","/admin/settings"],["admin-audit-logs","/admin/audit-logs"],
  ["not-found","/not-a-real-orindle-page",404],["product-not-found","/launches/not-a-published-product",404],["category-not-found","/categories/not-a-real-category",404],["founder-not-found","/founders/not-a-founder",404],["guide-not-found","/guides/not-a-guide",404],["dashboard-product-not-found","/dashboard/products/not-a-real-product",404],
];
const selected = process.env.QA_ROUTES ? new Set(process.env.QA_ROUTES.split(",")) : null;
const sizes = process.env.QA_VIEWPORTS ? viewports.filter(([w]) => process.env.QA_VIEWPORTS.split(",").includes(String(w))) : viewports;
await mkdir(out,{recursive:true}); await mkdir(results,{recursive:true});
const browser = await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE || undefined,headless:true,args:["--no-sandbox","--disable-dev-shm-usage"]});
const manifest={base,viewports:sizes,routes:[],screenshots:[],accessibility:[],performance:[],referenceBrowser:{url:"https://stackboo.com/",status:"see RESEARCH_NOTES.md",note:"The separate manual Chromium attempt and live text fetch are recorded in the research notes."}};
const errors=[];
try {
  for(const [width,height] of sizes) {
    const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1,reducedMotion:"reduce"});
    const page=await context.newPage();
    page.on("pageerror",error=>errors.push({width,route:page.url(),message:error.message}));
    for(const [name,path,expected=200] of routes) {
      if(selected && !selected.has(name)) continue;
      const response=await page.goto(`${base}${path}`,{waitUntil:"networkidle",timeout:30000});
      const status=response?.status() ?? 0;
      await page.evaluate(()=>document.fonts.ready);
      const check=await page.evaluate(()=>({width:window.innerWidth,scroll:document.documentElement.scrollWidth,h1:document.querySelectorAll("h1").length,spotlight:document.querySelectorAll("[data-placement='spotlight']").length,rails:document.querySelectorAll(".ad-rail [data-slot]").length,title:document.title}));
      const file=`${name}-${width}x${height}.png`;
      await page.screenshot({path:`${out}/${file}`,animations:"disabled",timeout:15000});
      manifest.screenshots.push(file);
      manifest.routes.push({name,path,width,height,status,expected,...check,overflow:check.scroll>width});
      if((width===390 || width===1440) && process.env.QA_A11Y!=="false") {
        await page.addScriptTag({path:require.resolve("axe-core/axe.min.js")});
        const scan=await page.evaluate(async()=>window.axe.run(document,{runOnly:{type:"tag",values:["wcag2a","wcag2aa","wcag21a","wcag21aa","wcag22aa"]}}));
        manifest.accessibility.push({name,path,width,violations:scan.violations.map(v=>({id:v.id,impact:v.impact,description:v.description,nodes:v.nodes.map(n=>({target:n.target,summary:n.failureSummary}))})),passes:scan.passes.length});
      }
      if(name==="home" && process.env.QA_FULL!=="false") {
        await page.evaluate(async()=>{const step=650;for(let y=0;y<document.documentElement.scrollHeight;y+=step){window.scrollTo({top:y,behavior:"instant"});await new Promise(r=>setTimeout(r,45));}window.scrollTo({top:0,behavior:"instant"});await document.fonts.ready;});
        await page.waitForTimeout(250);
        const full=`home-full-${width}x${height}.png`;
        await page.screenshot({path:`${out}/${full}`,fullPage:true,animations:"disabled",timeout:20000});
        manifest.screenshots.push(full);
      }
    }
    await context.close();
  }
  for(const [width,height] of [[390,844],[1440,900]]) {
    if(!sizes.some(([w])=>w===width)) continue;
    for(let run=1;run<=3;run++) {
      const context=await browser.newContext({viewport:{width,height},deviceScaleFactor:1});
      await context.addInitScript(()=>{window.qaPerf={lcp:0,cls:0,inp:0};try{new PerformanceObserver(list=>{for(const e of list.getEntries())window.qaPerf.lcp=e.startTime;}).observe({type:"largest-contentful-paint",buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.qaPerf.cls+=e.value;}).observe({type:"layout-shift",buffered:true});new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.interactionId)window.qaPerf.inp=Math.max(window.qaPerf.inp,e.duration);}).observe({type:"event",buffered:true,durationThreshold:16});}catch{}});
      const page=await context.newPage();
      await page.goto(`${base}/`,{waitUntil:"networkidle"});
      await page.getByRole("button",{name:"Search ORINDLE"}).click();
      await page.keyboard.press("Escape");
      await page.waitForTimeout(1000);
      const perf=await page.evaluate(()=>{const navigation=performance.getEntriesByType("navigation")[0];const resources=performance.getEntriesByType("resource");return {...window.qaPerf,ttfb:navigation?.responseStart??0,dom: navigation?.domContentLoadedEventEnd??0,load:navigation?.loadEventEnd??0,transfer:resources.reduce((n,r)=>n+(r.transferSize||0),0),decoded:resources.reduce((n,r)=>n+(r.decodedBodySize||0),0)};});
      manifest.performance.push({width,height,run,...perf});
      await context.close();
    }
  }
} finally {
  await browser.close();
  manifest.errors=errors;
  manifest.summary={screenshots:manifest.screenshots.length,routes:manifest.routes.length,accessibility:manifest.accessibility.length,violations:manifest.accessibility.reduce((n,s)=>n+s.violations.length,0),overflow:manifest.routes.filter(r=>r.overflow).length,unexpectedStatus:manifest.routes.filter(r=>r.status!==r.expected).length,pageErrors:errors.length};
  await writeFile(`${out}/manifest.json`,JSON.stringify(manifest,null,2));
  await writeFile(`${results}/visual-audit.json`,JSON.stringify(manifest,null,2));
  console.log(JSON.stringify(manifest.summary,null,2));
}
