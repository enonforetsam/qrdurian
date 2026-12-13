// QR Durian's optional, single-workspace server. It is never required by
// ordinary static QR designs. Only explicit actions send project data.
import { createServer } from "node:http";
import { DatabaseSync } from "node:sqlite";
import { randomBytes, timingSafeEqual } from "node:crypto";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../",import.meta.url));
const types = {
  ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript",
  ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png",
  ".svg": "image/svg+xml", ".webp": "image/webp", ".ico": "image/x-icon",
};
const asset = /^\/(?:index\.html|manifest\.json|(?:vendor\/)?[A-Za-z0-9][\w.-]*\.(?:css|js|png|svg|webp|woff2|ico))$/;
const token = () => randomBytes(15).toString("base64url");
const fail = (status,message) => { throw Object.assign(new Error(message), {status}); };
const esc = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const label = (value,max=80) => {
  if (typeof value !== "string" || !value.trim() || value.length > max) fail(400,"Enter a name up to "+max+" characters.");
  return value.trim();
};
function destination(value) {
  if (typeof value !== "string" || value.length>2048) fail(400,"Enter a full web address.");
  let parsed;
  try { parsed=new URL(value); } catch { fail(400,"Enter a full web address starting with https://."); }
  if (!["https:","http:"].includes(parsed.protocol) || parsed.username || parsed.password) fail(400,"Use a public website address without a username or password.");
  return parsed.href;
}
function stamp(value) {
  if (value == null || value==="") return null;
  if (!Number.isSafeInteger(value) || value<1 || value>8640000000000000) fail(400,"Check the schedule.");
  return value;
}
function linkInfo(body, prior) {
  const name=label(body.name), start=stamp(body.start), end=stamp(body.end);
  if (start && end && start>=end) fail(400,"Expiry must come after the start.");
  const kind=body.kind;
  if (prior && prior.kind!==kind) fail(400,"Link type cannot be changed.");
  const result={name,kind,start,end};
  if (kind==="links") result.url=destination(body.url);
  else if (kind==="stores") {
    result.ios=destination(body.ios); result.android=destination(body.android); result.url=destination(body.url);
  } else if (kind==="pages") {
    if (!Array.isArray(body.items) || !body.items.length || body.items.length>12) fail(400,"Add 1–12 page links.");
    result.items=body.items.map(item=>({name:label(item?.name),url:destination(item.url)}));
  } else if (kind==="files") {
    // A file can be replaced while retaining its URL and print artwork.
    if (!body.file && prior) result.filename=prior.filename;
    else {
      if (!body.file) fail(400,"Choose a document to publish.");
      const name=label(body.filename,160);
      if (!/\.(pdf|txt|docx|xlsx|pptx|odt|csv)$/i.test(name)) fail(400,"Choose a supported document.");
      result.filename=name.replace(/[^\w. -]/g,"_").replace(/^\.+/,"_");
    }
  } else fail(400,"Choose a supported link type.");
  return result;
}
async function jsonBody(req) {
  if (req.headers["content-type"]?.split(";")[0]!=="application/json") fail(415,"Send JSON.");
  const max=15*1024*1024;
  if (Number(req.headers["content-length"])>max) fail(413,"Upload is too large.");
  const chunks=[];
  let size=0;
  for await (const chunk of req) {
    size+=chunk.length;
    if (size>max) fail(413,"Upload is too large.");
    chunks.push(chunk);
  }
  let data;
  try { data=JSON.parse(Buffer.concat(chunks).toString()); } catch { fail(400,"Check the request."); }
  if (!data || typeof data!=="object" || Array.isArray(data)) fail(400,"Check the request.");
  return data;
}
function page(res, title, inner, status=200, script="") {
  const nonce=token();
  res.setHeader("Content-Security-Policy","default-src 'none'; style-src 'nonce-"+nonce+"'; script-src 'nonce-"+nonce+"'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");
  res.writeHead(status,{"Content-Type":types[".html"]});
  res.end(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title>
<style nonce="${nonce}">
*{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at top,#fff7c6,#dfeee3);min-height:100svh;padding:48px 18px;font:16px/1.45 system-ui,sans-serif;color:#133c2f}
main{max-width:460px;margin:auto;padding:30px;background:#fffefa;border-radius:28px;box-shadow:0 10px 45px #244b3618;text-align:center;overflow-wrap:anywhere}
h1{margin:12px 0 24px;line-height:1.2;font-size:28px}a{display:block;margin-top:12px;padding:15px 18px;background:#0a5943;color:white;text-decoration:none;border-radius:16px;font-weight:650}
a:hover,a:focus{color:#143c2e;background:#ffda50}small{display:block;margin-top:8px;color:#586962}#count{font-size:24px;font-weight:700;font-variant-numeric:tabular-nums}
</style></head><body><main><h1>${esc(title)}</h1>${inner}</main>${script?'<script nonce="'+nonce+'">'+script+'</script>':""}</body></html>`);
}
const countdown=ms=>'let remaining='+ms+`;const start=performance.now();function tick(){
  const s=Math.ceil((remaining-(performance.now()-start))/1000);
  if(s<=0){location.reload();return}
  document.getElementById("count").textContent=[Math.floor(s/86400)+"d",Math.floor(s%86400/3600)+"h",Math.floor(s%3600/60)+"m",s%60+"s"].join(" ");
  setTimeout(tick,1000);
}tick()`;
function publicLink(db,id,req,res,countryHeader) {
  const row=db.prepare("SELECT info FROM links WHERE id=?").get(id);
  if (!row) return page(res,"Link unavailable","<p>Check your QR code or ask its owner.</p>",404);
  const info=JSON.parse(row.info), now=Date.now();
  if (info.end && info.end<=now) return page(res,info.name,"<p>This link has expired.</p>",410);
  if (info.start && info.start>now) return page(res,info.name,
    '<p>Opens in</p><div id="count"></div><small>'+new Date(info.start).toUTCString()+'</small>',200,countdown(info.start-now));
  const ua=req.headers["user-agent"] || "";
  const device=/iPhone|iPod|iPad/i.test(ua)?"iOS":/Android/i.test(ua)?"Android":"Other";
  if (req.method==="GET") {
    const country=countryHeader?req.headers[countryHeader]:"";
    db.prepare("INSERT INTO visits VALUES (?,?,?,?,1) ON CONFLICT(id,day,device,country) DO UPDATE SET n=n+1")
      .run(id,new Date(now).toISOString().slice(0,10),device,/^[A-Z]{2}$/.test(country)?country:"Unknown");
  }
  if (info.kind==="pages") {
    return page(res,info.name,info.items.map(item=>'<a rel="noreferrer" href="'+esc(item.url)+'">'+esc(item.name)+'</a>').join(""));
  }
  if (info.kind==="files") {
    const file=db.prepare("SELECT file FROM links WHERE id=?").get(id).file;
    res.writeHead(200,{"Content-Type":"application/octet-stream","Content-Disposition":'attachment; filename="'+info.filename+'"',
      "Content-Security-Policy":"sandbox; default-src 'none'","Content-Length":file.length});
    return res.end(file);
  }
  const target=info.kind==="stores" ? {iOS:info.ios,Android:info.android,Other:info.url}[device] : info.url;
  res.writeHead(302,{Location:target});res.end();
}

async function suggested(input,ai) {
  if (!ai?.url || !ai.model) fail(503,"No AI provider is configured. Ask your workspace owner to set one up.");
  const prompt=label(input.prompt,500);
  const messages=[
    {role:"system",content:"Design a scannable QR sign. Return ONLY JSON with name (up to 40 chars), caption (up to 50 chars), ink (dark QR), paper (very light QR card), background (poster). Each color must be a #rrggbb hex string. Use at least 7:1 contrast between ink and paper."},
    {role:"user",content:prompt}
  ];
  try {
    const response=await fetch(ai.url,{
      method:"POST",headers:{"Content-Type":"application/json",...(ai.key?{Authorization:"Bearer "+ai.key}:{})},
      body:JSON.stringify({model:ai.model,messages}),redirect:"error",signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) throw new Error();
    const payload=await response.json();
    const {name,caption,ink,paper,background}=JSON.parse(payload.choices[0].message.content.trim().replace(/^```(?:json)?\s*|\s*```$/g,""));
    if (![ink,paper,background].every(c=>typeof c==="string" && /^#[\da-f]{6}$/i.test(c))) throw new Error();
    const lum=hex=>hex.slice(1).match(/../g).reduce((sum,pair,i)=>{
      const c=parseInt(pair,16)/255;
      return sum+[.2126,.7152,.0722][i]*(c<=.04045?c/12.92:((c+.055)/1.055)**2.4);
    },0);
    if ((lum(paper)+.05)/(lum(ink)+.05)<4.5) throw new Error();
    return {name:label(name,40),caption:label(caption,50),ink,paper,background};
  } catch { fail(502,"The AI provider did not return a usable palette. Try another description."); }
}

function current(db,table,id,revision) {
  if (!id) return;
  // table comes only from the internal route mapping.
  const row=db.prepare("SELECT id,version,info FROM "+table+" WHERE id=?").get(id);
  if (!row) fail(404,"This item no longer exists. Refresh the list.");
  if (row.version!==revision) fail(409,"Another editor saved a newer version. Reload it or save your edits as a new item.");
  return row;
}
function stats(db,id) {
  const rows=db.prepare("SELECT * FROM visits WHERE id=? ORDER BY day DESC").all(id);
  const total={hits:0,days:{},devices:{},countries:{}};
  for (const {day,device,country,n} of rows) {
    total.hits+=n;
    for (const [bucket,key] of [[total.days,day],[total.devices,device],[total.countries,country]]) bucket[key]=(bucket[key]||0)+n;
  }
  return total;
}
function save(db,table,id,body) {
  const row=current(db,table,id,body.version);
  const next={id:id||token(),updated:Date.now(),version:(row?.version||0)+1};
  if (table==="links") {
    const info=linkInfo(body,row && JSON.parse(row.info));
    let file=null;
    if (info.kind==="files" && body.file) {
      if (typeof body.file!=="string" || !/^[\w+/]+=*$/.test(body.file)) fail(400,"Invalid document.");
      file=Buffer.from(body.file,"base64");
      if (!file.length || file.length>10*1024*1024) fail(413,"Choose a document up to 10 MB.");
      if (/\.pdf$/i.test(info.filename) && !file.subarray(0,5).equals(Buffer.from("%PDF-"))) fail(400,"That file does not appear to be a PDF.");
    }
    if (row) db.prepare("UPDATE links SET info=?, file=COALESCE(?,file), updated=?,version=? WHERE id=?")
      .run(JSON.stringify(info),file,next.updated,next.version,id);
    else db.prepare("INSERT INTO links VALUES(?,?,?,?,?)").run(next.id,JSON.stringify(info),file,next.updated,next.version);
    return {...next,...info};
  }
  const {name,snapshot}=body;
  const info={name:label(name,64)};
  if (!snapshot || typeof snapshot.design!=="string" || !snapshot.design.length || snapshot.design.length>100000 ||
      typeof snapshot.look!=="string" || !["png","jpg","svg","pdf"].includes(snapshot.type)) fail(400,"Invalid design.");
  const {design,logo,look,type}=snapshot;
  const json=JSON.stringify({design,logo,look,type});
  if (Buffer.byteLength(json)>7000000) fail(413,"Save a smaller design.");
  if (row) db.prepare("UPDATE projects SET info=?,snapshot=?,updated=?,version=? WHERE id=?")
    .run(JSON.stringify(info),json,next.updated,next.version,id);
  else db.prepare("INSERT INTO projects VALUES(?,?,?,?,?)").run(next.id,JSON.stringify(info),json,next.updated,next.version);
  return {...next,...info};
}

export function workspace({database,key,publicUrl,editorOrigins=[],countryHeader,ai}) {
  if (!/^[\w-]{32,128}$/.test(key||"")) throw new Error("Use a workspace key of at least 32 random URL-safe characters.");
  const origin=new URL(publicUrl);
  if (!["https:","http:"].includes(origin.protocol) || origin.origin!==publicUrl) throw new Error("QRD_PUBLIC_URL must be a bare origin, e.g. https://qr.example.org");
  const allowed=new Set([publicUrl,...editorOrigins]);
  const db=new DatabaseSync(database);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    CREATE TABLE IF NOT EXISTS links(id TEXT PRIMARY KEY, info TEXT NOT NULL, file BLOB, updated INTEGER, version INTEGER);
    CREATE TABLE IF NOT EXISTS projects(id TEXT PRIMARY KEY, info TEXT NOT NULL, snapshot TEXT NOT NULL, updated INTEGER, version INTEGER);
    CREATE TABLE IF NOT EXISTS visits(id TEXT REFERENCES links(id) ON DELETE CASCADE,day TEXT,device TEXT,country TEXT,n INTEGER,PRIMARY KEY(id,day,device,country));
  `);
  const tokenBytes=Buffer.from("Bearer "+key);
  const serve=createServer(async(req,res)=>{
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("X-Frame-Options","DENY");
    res.setHeader("Referrer-Policy","no-referrer");
    res.setHeader("Cache-Control","no-store");
    const reply=(body,status=200)=>{
      res.writeHead(status,{"Content-Type":"application/json; charset=utf-8"});
      res.end(JSON.stringify(body));
    };
    try {
      const path=req.url.split("?")[0], method=req.method;
      const read=method==="GET" || method==="HEAD";
      const match=path.match(/^\/q\/([\w-]{20})$/);
      if (read && match) return publicLink(db,match[1],req,res,countryHeader);
      if (!path.startsWith("/studio/v1/")) {
        if (!read || (path!=="/" && !asset.test(path))) fail(404,"Not found.");
        const name=path==="/"?"index.html":path.slice(1);
        const data=await readFile(resolve(root,name));
        res.writeHead(200,{"Content-Type":types[extname(name)],"Cache-Control":"no-cache"});
        return res.end(data);
      }
      if (req.headers.origin) {
        if (!allowed.has(req.headers.origin)) fail(403,"This editor origin is not enabled on this server.");
        res.setHeader("Access-Control-Allow-Origin",req.headers.origin);
        res.setHeader("Vary","Origin");
      }
      if (method==="OPTIONS") {
        res.writeHead(204,{"Access-Control-Allow-Methods":"GET,POST,PUT,DELETE,OPTIONS",
          "Access-Control-Allow-Headers":"Authorization,Content-Type"});
        return res.end();
      }
      const auth=Buffer.from(req.headers.authorization||"");
      if (auth.length!==tokenBytes.length || !timingSafeEqual(auth,tokenBytes)) fail(401,"Check your workspace key.");
      const route=path.slice("/studio/v1/".length);
      if (method==="GET" && route==="connect") return reply({publicUrl,ai:!!(ai?.url && ai.model)});
      if (method==="POST" && route==="design") return reply(await suggested(await jsonBody(req),ai));
      const parts=route.match(/^(links|projects)(?:\/([\w-]{20})(\/stats)?)?$/);
      if (!parts) fail(404,"Unknown operation.");
      const [,table,id,metrics]=parts;
      if (method==="GET" && !id) {
        const rows=db.prepare("SELECT id,info,version,updated FROM "+table+" ORDER BY updated DESC").all();
        return reply(rows.map(({id,info,version,updated})=>({id,...JSON.parse(info),version,updated})));
      }
      if (method==="GET" && metrics && table==="links") {
        if (!db.prepare("SELECT 1 FROM links WHERE id=?").get(id)) fail(404,"Choose a valid link.");
        return reply(stats(db,id));
      }
      if (metrics) fail(405,"Unknown operation.");
      if (method==="GET" && table==="projects") {
        const row=db.prepare("SELECT * FROM projects WHERE id=?").get(id);
        if (!row) fail(404,"Design was removed. Refresh the list.");
        return reply({id,version:row.version,snapshot:JSON.parse(row.snapshot),...JSON.parse(row.info)});
      }
      if ((method==="POST" && !id) || (method==="PUT" && id)) {
        const body=await jsonBody(req);
        return reply(save(db,table,id,body),id?200:201);
      }
      if (method==="DELETE" && id) {
        const body=await jsonBody(req);
        current(db,table,id,body.version);
        db.prepare("DELETE FROM "+table+" WHERE id=?").run(id);
        return reply({ok:true});
      }
      fail(405,"Unknown operation.");
    } catch (e) {
      if (res.headersSent) return res.end();
      if (e.status) return reply({error:e.message},e.status);
      if (e.code==="ENOENT") return reply({error:"File missing."},404);
      return reply({error:"Workspace error. Check server storage."},500);
    }
  });
  serve.on("close",()=>db.close());
  return serve;
}
