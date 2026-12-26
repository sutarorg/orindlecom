import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join } from "node:path";

const root = process.env.PAGES_ROOT ?? "apps/web/out";
const prefix = process.env.PAGES_PREFIX ?? "/orindlecom";
const port = Number(process.env.PORT ?? 4173);
const types = { ".html":"text/html; charset=utf-8", ".css":"text/css", ".js":"text/javascript", ".json":"application/json", ".xml":"application/xml", ".txt":"text/plain", ".svg":"image/svg+xml", ".png":"image/png", ".webp":"image/webp", ".woff2":"font/woff2" };
createServer(async (request,response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url ?? "/", "http://localhost").pathname);
    const relative = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname;
    let file = join(root, relative || "/");
    try { if ((await stat(file)).isDirectory()) file = join(file,"index.html"); } catch { /* fall through to custom 404 */ }
    let status = 200, data;
    try { data = await readFile(file); } catch { status = 404; data = await readFile(join(root,"404.html")); file = "404.html"; }
    response.writeHead(status,{"Content-Type":types[extname(file)] ?? "application/octet-stream"}); response.end(data);
  } catch { response.writeHead(500); response.end("Static preview error"); }
}).listen(port,"0.0.0.0",() => console.log(`Pages preview at http://0.0.0.0:${port}${prefix}`));
