// File-backed editor, isolated Chrome profile, no server or npm dependencies.
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { existsSync, mkdtempSync, readFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as delay } from "node:timers/promises";

async function openEditor(t) {
  const chrome = process.env.CHROME || [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium-browser", "/usr/bin/chromium",
  ].find(existsSync);
  assert.ok(chrome, "Set CHROME to a Chrome binary");
  const profile = mkdtempSync(join(tmpdir(), "qrd-library-"));
  const proc = spawn(chrome, ["--headless=new", "--disable-gpu", "--no-sandbox", "--remote-debugging-port=0",
    "--user-data-dir=" + profile, new URL("../index.html", import.meta.url).href], {stdio:"ignore"});
  let socket;
  t.after(async () => {
    socket?.close();
    if (proc.kill()) await once(proc, "exit");
    await rm(profile, {recursive:true, force:true, maxRetries:3});
  });
  const portFile = join(profile, "DevToolsActivePort");
  while (!existsSync(portFile)) await delay(50);
  const port = readFileSync(portFile, "utf8").split("\n")[0];
  while (!socket) {
    const tabs = await (await fetch("http://127.0.0.1:" + port + "/json/list")).json();
    const page = tabs.find(tab => tab.type === "page");
    if (page) socket = new WebSocket(page.webSocketDebuggerUrl);
    else await delay(50);
  }
  await once(socket, "open");
  let id = 0;
  async function evaluate(expression) {
    socket.send(JSON.stringify({id:++id, method:"Runtime.evaluate", params:{expression, awaitPromise:true, returnByValue:true}}));
    for (;;) {
      const [event] = await once(socket, "message");
      const reply = JSON.parse(event.data);
      if (reply.id !== id) continue;
      if (reply.error) throw Error(reply.error.message);
      if (reply.result.exceptionDetails) throw Error(reply.result.exceptionDetails.exception?.description || "Evaluation failed");
      return reply.result.result.value;
    }
  }
  while (!await evaluate("document.readyState === 'complete' && typeof libraryReady !== 'undefined' && libraryReady && !qrPending")) await delay(100);
  return evaluate;
}

test("library upgrades old saves, keeps history and restores backups without overwriting", {timeout:60_000}, async t => {
  const evaluate = await openEditor(t);
  // Install a v1 database and a design from before frames, layers and gradients.
  await evaluate('(' + (async () => {
    const legacy = projectSnapshot();
    const fields = designFields(legacy.design);
    for (const spec of Object.values(SHARE_FIELDS)) if (spec.optional) delete fields[spec.k];
    fields.u = "https://example.org/first";
    legacy.design = btoa(unescape(encodeURIComponent(JSON.stringify(fields))));
    await new Promise((resolve, reject) => {
      const open = indexedDB.open("qrdurian", 1);
      open.onupgradeneeded = () => {
        open.result.createObjectStore("designs").add(legacy, "original");
        open.result.createObjectStore("library", {keyPath:"id"}).add({
          id:"original", name:"Menu", updated:1, format:"Square", thumbnail:"",
        });
      };
      open.onerror = () => reject(open.error);
      open.onsuccess = () => { open.result.close(); resolve(); };
    });
  }) + ')()');
  const result = await evaluate('(' + (async () => {
    await refreshLibrary();
    const [original] = libraryItems;
    const latest = projectSnapshot(), saved = {...original, updated:2, folder:"Summer", favorite:true, template:true, tags:["menu"]};
    await storeProject(original, saved, latest);
    let conflict = false;
    try { await storeProject(original, null); } catch (e) { conflict = e.message === "changed"; }
    const [version] = await readProject(saved, true);
    const legacy = validSnapshot(version.snapshot) && designFields(version.snapshot.design).u;
    let exportBlob;
    const originalSave = saveBlob;
    saveBlob = blob => { exportBlob = blob; };
    try { await downloadCollection([saved], true); }
    finally { saveBlob = originalSave; }
    const {projects: entries} = JSON.parse(await exportBlob.text());
    const privateInputs = entries.some(e => e.snapshot.draft || e.versions.some(v => v.snapshot.draft));
    await storeCollection(await parseCollection(entries));
    await refreshLibrary();
    $("projectFilter").value = "template";
    $("projectSearch").value = "#menu";
    $("folderFilter").value = "f:Summer";
    const filtered = filteredProjects();
    const copy = filtered.find(e => e.id !== original.id);
    const copyHistory = await readProject(copy, true);
    let rejected = false;
    try { await storeCollection(await parseCollection([...entries, {...entries[0], thumbnail:"https://example.org/untrusted"}])); }
    catch { rejected = true; }
    const count = await projects("readonly", items => items.count());
    let cursor = {...saved, favorite:false, updated:3};
    await storeProject(saved, cursor);
    const unchanged = (await readProject(cursor, true)).length;
    for (let n = 0; n < 12; n++) {
      const next = {...cursor, updated:cursor.updated + 1};
      const fields = designFields(latest.design);
      fields.u = "https://example.org/menu/" + n;
      const design = btoa(unescape(encodeURIComponent(JSON.stringify(fields))));
      await storeProject(cursor, next, {...latest, design});
      cursor = next;
    }
    const versions = await readProject(cursor, true);
    const newest = designFields(versions[0].snapshot.design).u;
    await storeProject(copy, null);
    const removed = await projects("readonly", (_items, _designs, _tx, versions) => versions.get(copy.id));
    return {legacy, conflict, privateInputs, filtered:filtered.length, favorite:copy.favorite,
      restored:copyHistory.length, rejected, count, removed:!removed, unchanged, retained:versions.length, newest};
  }) + ')()');
  assert.deepEqual(result, {legacy:"https://example.org/first", conflict:true, privateInputs:false, filtered:2,
    favorite:true, restored:1, rejected:true, count:2, removed:true, unchanged:1, retained:10, newest:"https://example.org/menu/10"});
});
