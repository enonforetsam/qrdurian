import { test } from "node:test";
import { strict as assert } from "node:assert";
import { randomBytes } from "node:crypto";
import { createServer } from "node:http";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { once } from "node:events";
import { workspace } from "./workspace.mjs";

async function start(t,overrides={}) {
  const key = randomBytes(32).toString("base64url");
  const publicUrl = "https://qr.example.org";
  const app = workspace({database:":memory:",key,publicUrl,...overrides});
  app.listen(0,"127.0.0.1");
  await once(app,"listening");
  const stop = ()=>app.listening && new Promise(resolve=>app.close(resolve));
  t.after(stop);
  const origin = "http://127.0.0.1:"+app.address().port;
  const read = (path,headers,method="GET")=>fetch(origin+path,{redirect:"manual",headers,method});
  async function api(path,method="GET",data,status=200,headers={}) {
    const res = await fetch(origin+"/studio/v1/"+path,{
      method,headers:{Authorization:"Bearer "+key,"Content-Type":"application/json",...headers},
      body:data && JSON.stringify(data)
    });
    const result = await res.json();
    assert.equal(res.status,status,JSON.stringify(result));
    return result;
  }
  return {api,read,publicUrl,stop};
}

test("only public assets are served and all editor operations require a key",async t=>{
  const {read,api,publicUrl} = await start(t);
  for (const path of ["/","/manifest.json","/vendor/lucide.min.js","/connected.js","/connected.css"]) {
    assert.equal((await read(path)).status,200,path);
  }
  for (const path of ["/server/run.mjs","/.git/config","/tests/connected.js","/workspace.key","/package.json"]) {
    assert.equal((await read(path)).status,404,path);
  }
  assert.equal((await read("/studio/v1/links")).status,401);
  assert.equal((await read("/studio/v1/connect",{origin:"https://elsewhere.example"})).status,403);
  const preflight = await read("/studio/v1/projects",{origin:publicUrl},"OPTIONS");
  assert.equal(preflight.status,204);
  assert.equal(preflight.headers.get("Access-Control-Allow-Origin"),publicUrl);
  assert.deepEqual(await api("connect"),{publicUrl,ai:false});
  await api("design","POST",{prompt:"Citrus"},503);
});

test("stable addresses, revision checks, schedules, analytics and deletion",async t=>{
  const {api,read} = await start(t,{countryHeader:"cf-ipcountry"});
  const payload = {name:"Menu",kind:"links",url:"https://example.org/lunch"};
  for (const url of ["javascript:alert()","file:///tmp/debug","data:text/html,example","https://foo:pass@example.org/"]) {
    await api("links","POST",{...payload,url},400);
  }
  const link = await api("links","POST",payload,201);
  const route = "/q/"+link.id, edit = "links/"+link.id;
  assert.deepEqual(await api("links"),[link]);
  assert.equal((await read(route,{},"HEAD")).status,302);
  const hit = await read(route,{"user-agent":"Android","cf-ipcountry":"MY"});
  assert.equal(hit.status,302);
  assert.equal(hit.headers.get("location"),payload.url);
  const next = await api(edit,"PUT",{...link,url:"https://example.org/supper"});
  assert.equal(next.id,link.id);
  assert.equal((await read(route)).headers.get("location"),next.url);
  await api(edit,"PUT",link,409);
  const future = await api(edit,"PUT",{...next,start:Date.now()+60000});
  assert.match(await (await read(route)).text(),/Opens in/);
  await api(edit,"PUT",{...future,end:Date.now()-1000},400);
  const expired = await api(edit,"PUT",{...future,start:null,end:Date.now()-1000});
  assert.equal((await read(route)).status,410);
  const stats = await api(edit+"/stats");
  assert.equal(stats.hits,2);
  assert.equal(Object.values(stats.days).reduce((a,b)=>a+b),2);
  assert.deepEqual(stats.devices,{Android:1,Other:1});
  assert.deepEqual(stats.countries,{MY:1,Unknown:1});
  await api(edit,"DELETE",link,409);
  await api(edit,"DELETE",expired);
  assert.equal((await read(route)).status,404);
  await api(edit+"/stats","GET",null,404);
});

test("store routes and escaped link pages",async t=>{
  const {api,read} = await start(t);
  const data = {kind:"stores",name:"Install",ios:"https://example.org/ios",android:"https://example.org/and",url:"https://example.org/web"};
  const store = await api("links","POST",data,201);
  for (const [agent,field] of [["Android","android"],["iPad","ios"],["iPhone","ios"],["Desktop","url"]]) {
    const visit = await read("/q/"+store.id,{"user-agent":agent,"cf-ipcountry":"MY"});
    assert.equal(visit.headers.get("location"),store[field]);
  }
  assert.deepEqual((await api("links/"+store.id+"/stats")).countries,{Unknown:4});
  const page = await api("links","POST",{kind:"pages",name:"<Title>",items:[{name:"<script>",url:data.url}]},201);
  const res = await read("/q/"+page.id);
  const html = await res.text();
  assert.match(html,/&lt;Title&gt;/);
  assert.match(html,/&lt;script&gt;/);
  assert.match(res.headers.get("content-security-policy"),/default-src 'none'/);
});

test("document links support replacing files without changing the URL",async t=>{
  const {api,read} = await start(t);
  const file = {kind:"files",name:"Menu",filename:"Menu.pdf"};
  await api("links","POST",file,400);
  await api("links","POST",{...file,file:"YWJj"},400);
  const entry = await api("links","POST",{...file,file:Buffer.from("%PDF-demo").toString("base64")},201);
  const route = "/q/"+entry.id;
  const visit = await read(route);
  assert.match(visit.headers.get("content-disposition"),/^attachment;/);
  assert.equal(await visit.text(),"%PDF-demo");
  const changed = await api("links/"+entry.id,"PUT",{...entry,name:"New menu"});
  assert.equal(await (await read(route)).text(),"%PDF-demo");
  await api("links/"+entry.id,"PUT",{...changed,filename:"Lunch.txt",file:"YWJj"});
  assert.equal(await (await read(route)).text(),"abc");
  assert.equal("file" in (await api("links"))[0],false);
});

test("projects omit inactive fields and prevent lost edits",async t=>{
  const {api} = await start(t);
  const snapshot = {design:"example",look:"green",type:"png"};
  const row = await api("projects","POST",{name:"Team",snapshot:{...snapshot,draft:{ignored:"local"}}},201);
  const path = "projects/"+row.id;
  assert.deepEqual(await api("projects"),[row]);
  assert.deepEqual((await api(path)).snapshot,snapshot);
  const update = await api(path,"PUT",{...row,name:"Team v2",snapshot});
  await api(path,"PUT",{...row,snapshot},409);
  assert.equal(update.version,2);
  await api(path,"DELETE",update);
  assert.deepEqual(await api("projects"),[]);
});

test("AI opt-in transmits only the prompt to a configured provider and validates results",async t=>{
  let request;
  const colors = {name:"Lime",caption:"Scan",ink:"#002200",paper:"#ffffff",background:"#ddeeff"};
  const provider = createServer(async(req,res)=>{
    let body = "";
    for await (const chunk of req) body += chunk;
    request = JSON.parse(body);
    res.end(JSON.stringify({choices:[{message:{content:JSON.stringify({...colors,extra:"omit"})}}]}));
  });
  provider.listen(0,"127.0.0.1");
  await once(provider,"listening");
  t.after(()=>provider.close());
  const {api} = await start(t,{ai:{url:"http://127.0.0.1:"+provider.address().port,model:"test"}});
  assert.deepEqual(await api("design","POST",{prompt:"Lime",qr:"secret"}),colors);
  assert.equal(request.messages[1].content,"Lime");
  assert.doesNotMatch(JSON.stringify(request),/secret/);
  colors.ink = "#fafafa";
  await api("design","POST",{prompt:"Lime"},502);
});

test("reopening the same database preserves addresses, counts and shared content",async t=>{
  const dir = await mkdtemp(join(tmpdir(),"qr-durian-test-"));
  try {
    const database = join(dir,"test.sqlite");
    const first = await start(t,{database});
    const record = await first.api("links","POST",{name:"Schedule",kind:"links",url:"https://example.org/"},201);
    const project = await first.api("projects","POST",{name:"Ticket",snapshot:{design:"test",look:"green",type:"png"}},201);
    const path = "/q/"+record.id;
    await first.read(path);
    await first.stop();
    const reopened = await start(t,{database});
    assert.deepEqual(await reopened.api("links"),[record]);
    assert.deepEqual(await reopened.api("projects"),[project]);
    assert.equal((await reopened.api("links/"+record.id+"/stats")).hits,1);
    assert.equal((await reopened.read(path)).headers.get("location"),record.url);
    await reopened.stop();
  } finally {
    await rm(dir,{recursive:true,force:true});
  }
});
