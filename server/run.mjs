import { mkdirSync,readFileSync,writeFileSync,existsSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { homedir } from "node:os";
import { join } from "node:path";
import { workspace } from "./workspace.mjs";

process.umask(0o077);
const env=process.env;
const dir=env.QRD_DATA || join(homedir(), ".qrdurian");
mkdirSync(dir,{recursive:true});
const keyFile=join(dir,"workspace.key");
if (!env.QRD_WORKSPACE_KEY && !existsSync(keyFile)) {
  writeFileSync(keyFile,randomBytes(32).toString("base64url")+"\n",{flag:"wx",mode:0o600});
}
const key=env.QRD_WORKSPACE_KEY || readFileSync(keyFile,"utf8").trim();
const port=Number(env.PORT||8091);
const publicUrl=(env.QRD_PUBLIC_URL || "http://127.0.0.1:"+port).replace(/\/$/,"");
const server=workspace({
  database:join(dir,"studio.sqlite"),key,publicUrl,
  editorOrigins:(env.QRD_EDITOR_ORIGINS || "").split(",").map(s=>s.trim()).filter(Boolean),
  countryHeader:env.QRD_COUNTRY_HEADER?.toLowerCase(),
  ai:{url:env.QRD_AI_URL,model:env.QRD_AI_MODEL,key:env.QRD_AI_KEY}
});
server.listen(port,env.QRD_BIND || "127.0.0.1",()=>{
  console.log("QR Durian online tools at",publicUrl);
  if (!env.QRD_WORKSPACE_KEY) console.log("Open the workspace key file privately:",keyFile);
});
