import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { chromium } from "playwright";
import sharp from "sharp";
import { normalizedDomain, safeWebUrl, sameDomain } from "@orindle/shared";
import { CrawlError, publicLinks, resolvePublic, safeFetch } from "./network";
import { suggestions } from "./ai";
import { emailLoop } from "./email";

const url=process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url || !key){console.error("ORINDLE crawler is not configured: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required. No job was claimed.");process.exit(1);}
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false}});
const bucket="orindle-media";
const worker=process.env.WORKER_ID || `orindle-${randomUUID()}`;
function checked<T>(result:{data:T;error:unknown}):T{if(result.error)throw new Error("Crawler storage or queue operation failed.");return result.data;}
async function upload(owner:string,job:string,type:string,bytes:Buffer,source:string){const image=await sharp(bytes,{limitInputPixels:40000000,animated:false}).rotate().resize({width:1440,height:1440,fit:"inside",withoutEnlargement:true}).webp({quality:80}).toBuffer();const meta=await sharp(image).metadata();const path=`${owner}/crawl/${job}/${type}-${randomUUID()}.webp`;checked(await db.storage.from(bucket).upload(path,image,{contentType:"image/webp",upsert:false}));checked(await db.from("crawl_assets").insert({job_id:job,storage_path:path,type,width:meta.width,height:meta.height,source_url:source}));return path;}
async function processJob(job:{id:string;owner_id:string;submitted_url:string;normalized_host:string}){
  const root=safeWebUrl(job.submitted_url);if(!root)throw new CrawlError("unsafe_url","The submitted URL is not public HTTP(S).");
  const first=await safeFetch(root,root,2*1024*1024);if(!first.mime.includes("html"))throw new CrawlError("mime","The submitted page is not HTML.");
  const hostname=new URL(first.url).hostname;const domain=normalizedDomain(first.url)!;const hosts=[hostname,domain,`www.${domain}`];const rules:string[]=[];
  for(const host of new Set(hosts)){try{const addresses=await resolvePublic(host);rules.push(`MAP ${host} ${addresses[0]}`);}catch{/* only the resolved target is required */}}
  const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH||undefined,args:["--no-sandbox","--disable-dev-shm-usage","--disable-background-networking","--disable-extensions","--disable-gpu","--no-first-run","--no-default-browser-check",`--host-resolver-rules=${[...rules,"MAP * ~NOTFOUND"].join(",")}`]});
  const sources:{url:string;title:string;text:string}[]=[];let candidates=[first.url];const visited=new Set<string>();let logo:string|undefined,og:string|undefined;
  try{
    for(let i=0;i<5 && i<candidates.length;i++){
      const target=candidates[i];if(visited.has(target))continue;visited.add(target);
      const response=await safeFetch(target,root,2*1024*1024);if(!response.mime.includes("html"))continue;
      const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,serviceWorkers:"block",acceptDownloads:false,ignoreHTTPSErrors:false,reducedMotion:"reduce"});
      await context.route("**/*",async route=>{const request=route.request();const address=request.url();if(address.startsWith("data:")||address.startsWith("blob:"))return route.continue();if(!safeWebUrl(address)||!sameDomain(root,address))return route.abort();try{await resolvePublic(new URL(address).hostname);return route.continue();}catch{return route.abort();}});
      try{
        const page=await context.newPage();page.setDefaultTimeout(12000);await page.goto(target,{waitUntil:"domcontentloaded",timeout:15000});await page.waitForTimeout(500);
        const extracted=await page.evaluate(()=>({title:document.title,text:document.body?.innerText?.slice(0,20000)||"",links:[...document.querySelectorAll<HTMLAnchorElement>("a[href]")].map(a=>a.href),logo:document.querySelector<HTMLLinkElement>('link[rel~="icon"],link[rel="apple-touch-icon"]')?.href,og:document.querySelector<HTMLMetaElement>('meta[property="og:image"]')?.content}));
        checked(await db.from("crawl_sources").upsert({job_id:job.id,url:target,title:extracted.title,source_type:"page",extracted_text:extracted.text},{onConflict:"job_id,url"}));sources.push({url:target,title:extracted.title,text:extracted.text});
        if(i===0){logo=extracted.logo;og=extracted.og;candidates=publicLinks(root,[target,...extracted.links]);}
        const screenshot=await page.screenshot({type:"png",fullPage:false,timeout:12000});await upload(job.owner_id,job.id,"desktop",screenshot,target);
        await page.setViewportSize({width:390,height:844});await page.waitForTimeout(200);const mobile=await page.screenshot({type:"png",fullPage:false,timeout:12000});await upload(job.owner_id,job.id,"mobile",mobile,target);
      }finally{await context.close();}
    }
    for(const [type,asset] of [["logo",logo],["other",og]] as const){if(!asset)continue;try{const safe=safeWebUrl(asset);if(!safe)continue;const fetched=await safeFetch(safe,root,5*1024*1024,true);if(!["image/png","image/jpeg","image/webp","image/gif"].includes(fetched.mime))continue;await upload(job.owner_id,job.id,type,fetched.buffer,fetched.url);}catch{/* optional logo and OG capture must not fail a useful page crawl */}}
    const ai=await suggestions(sources);checked(await db.from("crawl_results").upsert({job_id:job.id,structured_content:ai??{name:"",tagline:"",description:"",category:"other",features:[],tags:[],pricing:"unknown",platforms:[],confidence:"low",evidence:[],refusal:"AI is not configured. Enter product details manually."},provenance:{sources:sources.map(s=>s.url),capturedAt:new Date().toISOString(),worker,mode:"verified-capture"},confidence:{ai:ai?.confidence??"low",sourceCount:sources.length}},{onConflict:"job_id"}));return ai?"completed":"partial";
  }finally{await browser.close();}
}
async function loop(){while(true){try{const claimed=await db.rpc("claim_crawl_queue",{p_worker:worker,p_seconds:360});if(claimed.error)throw claimed.error;const message=claimed.data?.[0];if(!message){await new Promise(resolve=>setTimeout(resolve,5000));continue;}const job=await db.from("crawl_jobs").select("*").eq("id",message.job_id).single();if(job.error||!job.data){checked(await db.rpc("finish_crawl_queue",{p_message:message.message_id,p_job:message.job_id,p_status:"failed",p_failure:"job_missing"}));continue;}if(job.data.status==="cancelled"){checked(await db.rpc("finish_crawl_queue",{p_message:message.message_id,p_job:job.data.id,p_status:"cancelled",p_failure:null}));continue;}try{const status=await processJob(job.data);checked(await db.rpc("finish_crawl_queue",{p_message:message.message_id,p_job:job.data.id,p_status:status,p_failure:null}));}catch(error){const code=error instanceof CrawlError?error.code:"worker_failed";checked(await db.rpc("finish_crawl_queue",{p_message:message.message_id,p_job:job.data.id,p_status:"failed",p_failure:code}));console.error(`Crawl ${job.data.id} failed: ${code}`);}}catch(error){console.error("Crawler queue unavailable:",error instanceof Error?error.message:"unknown");await new Promise(resolve=>setTimeout(resolve,10000));}}}
void loop();
void emailLoop(db);
