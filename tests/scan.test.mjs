// QRDurian ~ the promise is "it scans". This test loads index.html in headless
// Chrome, applies every look through the app's own UI, and asserts the app's
// scan check (jsQR decoding the rendered artwork offscreen) reports a scan.
// No npm dependencies: Node's built-in WebSocket drives Chrome over CDP.
// Run: npm test   (CHROME=/path/to/chrome to override the binary)
import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const CHROME = process.env.CHROME || [
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium-browser", "/usr/bin/chromium",
].find((p) => existsSync(p));
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".json": "application/json" };

// tiny static server for the repo root (file:// would block some canvas reads)
function serve({prettyUrls=false}={}) {
  return new Promise((resolve) => {
    const srv = createServer((req, res) => {
      if (prettyUrls && req.url.split("?")[0] === "/index.html") {
        res.writeHead(308, {location:"/"});
        return res.end();
      }
      const path = req.url.split("?")[0] === "/" ? "/index.html" : req.url.split("?")[0];
      try {
        const body = readFileSync(join(ROOT, path));
        res.writeHead(200, { "content-type": MIME[extname(path)] || "application/octet-stream" });
        res.end(body);
      } catch {
        res.writeHead(404); res.end();
      }
    }).listen(0, "127.0.0.1", () => resolve({ srv, port: srv.address().port }));
  });
}

async function launchChrome(port) {
  const profile = mkdtempSync(join(tmpdir(), "qrd-"));
  const proc = spawn(CHROME, [
    "--headless=new", "--disable-gpu", "--no-sandbox", "--hide-scrollbars", "--window-size=1440,1000",
    `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "about:blank",
  ], { stdio: "ignore" });
  for (let i = 0; i < 50; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page) return { proc, ws: page.webSocketDebuggerUrl };
    } catch {}
    await new Promise((r) => setTimeout(r, 200));
  }
  proc.kill(); throw new Error("Chrome did not start");
}

function cdp(url) {
  const ws = new WebSocket(url);
  let id = 0; const pending = new Map();
  ws.addEventListener("message", (m) => {
    const msg = JSON.parse(m.data);
    if (msg.id && pending.has(msg.id)) { pending.get(msg.id)(msg); pending.delete(msg.id); }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    const i = ++id; pending.set(i, (msg) => (msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result)));
    ws.send(JSON.stringify({ id: i, method, params }));
  });
  const ready = new Promise((r) => ws.addEventListener("open", r));
  const evaluate = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.text + " " + (r.exceptionDetails.exception?.description || ""));
    return r.result.value;
  };
  return { ready, send, evaluate, close: () => ws.close() };
}

test("every look scans", { timeout: 180_000 }, async (t) => {
  assert.ok(CHROME, "Chrome not found; set CHROME=/path/to/chrome");
  const { srv, port: httpPort } = await serve();
  const { proc, ws } = await launchChrome(9333 + Math.floor(Math.random() * 500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  await c.send("Page.enable");
  await c.send("Page.navigate", { url: `http://127.0.0.1:${httpPort}/` });
  // wait for the app: the looks strip is populated by script
  await c.evaluate(`new Promise((res, rej) => { let n = 0; const t = setInterval(() => {
      if (document.querySelectorAll('#looksStrip .look').length > 0) { clearInterval(t); res(); }
      if (++n > 100) { clearInterval(t); rej(new Error('looks strip never populated')); } }, 100); })`);
  const looks = await c.evaluate(`[...document.querySelectorAll('#looksStrip .look')].map(b => b.dataset.theme)`);
  assert.ok(looks.length >= 24, `expected ≥24 looks, got ${looks.length}`);
  const failures = [];
  for (const name of looks) {
    const badge = await c.evaluate(`new Promise((res) => {
      const b = document.querySelector('#looksStrip .look[data-theme="${name}"]');
      const badge = document.getElementById('scanBadge');
      badge.textContent = '';
      b.click();
      let n = 0; const t = setInterval(() => {
        const txt = badge.textContent.trim();
        if (txt) { clearInterval(t); res(txt); }
        if (++n > 80) { clearInterval(t); res('(no badge after 8s)'); } }, 100); })`);
    if (!/Scans/.test(badge) || /May not/.test(badge)) failures.push(`${name}: ${badge}`);
  }
  // Check full 600 px posters for every additional illustration. Use the
  // production renderer directly to avoid a debounce delay for every preset.
  const posters = await c.evaluate(`(async()=>{
    await loadJsQR();
    await Promise.all(Object.keys(FONT_DEFS).map(ensureFont));
    const failed=[];
    for (const t of collection.looks) {
      lookState(t);
      const c=await renderDesignCanvas(600,600);
      const img=c.getContext("2d").getImageData(0,0,600,600);
      if(jsQR(img.data,600,600)?.data!==state.data) failed.push(t.name);
    }
    return {count:collection.looks.length,failed};
  })()`);
  assert.ok(posters.count>=84);
  failures.push(...posters.failed);
  assert.deepEqual(failures, [], "looks that did not scan:\n" + failures.join("\n"));
});

test("share-hash keys are documented in API.md", () => {
  const html = readFileSync(join(ROOT, "index.html"), "utf8");
  const api = readFileSync(join(ROOT, "API.md"), "utf8");
  const keys = new Set([...html.matchAll(/hash key `([a-z])`/g)].map((m) => m[1]));
  for (const k of keys) assert.ok(api.includes("`" + k + "`") || api.includes(k + "="), `hash key ${k} missing from API.md`);
});

test("editor content modes, imported payloads and exports stay consistent", { timeout: 120_000 }, async (t) => {
  const { srv, port: httpPort } = await serve();
  const { proc, ws } = await launchChrome(9833 + Math.floor(Math.random() * 500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  await c.send("Page.navigate", { url: `http://127.0.0.1:${httpPort}/` });
  await c.evaluate(`new Promise((resolve, reject) => { let n = 0; const timer = setInterval(() => {
    if (document.querySelectorAll('#looksStrip .look').length && document.querySelector('#content').value) { clearInterval(timer); resolve(); }
    if (++n > 100) { clearInterval(timer); reject(Error('app not ready')); }
  }, 100); })`);
  const initial = await c.evaluate(`document.getElementById('content').value`);
  const wifiEmpty = await c.evaluate(`(() => {
    document.querySelector('[data-type="wifi"]').click();
    return { rawHidden: document.getElementById('rawContentField').hidden,
      disabled: document.getElementById('downloadBtn').disabled,
      empty: !document.getElementById('previewEmpty').hidden };
  })()`);
  assert.deepEqual(wifiEmpty, { rawHidden: true, disabled: true, empty: true });
  const wifi = await c.evaluate(`(() => {
    const ssid = document.getElementById('tfWifiSsid'), password = document.getElementById('tfWifiPass');
    ssid.value = 'Cafe;Guest'; password.value = 'test:1234';
    password.dispatchEvent(new Event('input', { bubbles: true }));
    return { data: document.getElementById('content').value, disabled: document.getElementById('downloadBtn').disabled,
      summary: document.getElementById('destinationSummary').textContent };
  })()`);
  assert.equal(wifi.data, 'WIFI:T:WPA;S:Cafe\\;Guest;P:test\\:1234;;');
  assert.equal(wifi.disabled, false);
  assert.ok(!wifi.summary.includes('1234'), 'password must not appear in preview summary');
  const restored = await c.evaluate(`(() => { document.querySelector('[data-type="link"]').click(); return document.getElementById('content').value; })()`);
  assert.equal(restored, initial, 'switching types restores the link draft');
  const invalidPhone = await c.evaluate(`(() => {
    document.querySelector('[data-type="wa"]').click();
    const el = document.getElementById('tfWaPhone'); el.value = '123'; el.dispatchEvent(new Event('input'));
    return document.getElementById('downloadBtn').disabled;
  })()`);
  assert.equal(invalidPhone, true);
  const validPhone = await c.evaluate(`(() => {
    const el = document.getElementById('tfWaPhone'); el.value = '+60 123456789'; el.dispatchEvent(new Event('input'));
    return document.getElementById('content').value;
  })()`);
  assert.equal(validPhone, 'https://wa.me/60123456789');
  const savedStyle = await c.evaluate(`(() => {
    document.getElementById('saveStyle').click();
    const saved = JSON.parse(localStorage.getItem('qrd_saved_style'));
    const before = state.data;
    state.fg = '#123456';
    document.getElementById('useStyle').click();
    return { noContent: !('data' in saved) && !('extra' in saved),
      contentPreserved: state.data === before, restored: state.fg === saved.fg };
  })()`);
  assert.deepEqual(savedStyle, { noContent: true, contentPreserved: true, restored: true });
  // Import a real image with a payload the generic URL input would normalize.
  // Exact preservation protects arbitrary codes, including payment payloads.
  const imported = 'https://example.com/one\nhttps://example.com/two';
  await c.evaluate(`(async () => {
    const blob = await new QRCodeStyling({width: 700, height: 700, margin: 30, data: ${JSON.stringify(imported)}, dotsOptions: {color:'#000000'}, backgroundOptions: {color:'#ffffff'}}).getRawData('png');
    const transfer = new DataTransfer(); transfer.items.add(new File([blob], 'roundtrip.png', {type:'image/png'}));
    const input = document.getElementById('qrUpload'); input.files = transfer.files; input.dispatchEvent(new Event('change'));
    await new Promise((resolve, reject) => { let n = 0; const timer = setInterval(() => {
      if (document.getElementById('content').value === ${JSON.stringify(imported)}) { clearInterval(timer); resolve(); }
      if (++n > 100) { clearInterval(timer); reject(Error('import did not preserve payload')); }
    }, 100); });
  })()`);
  const roundtrip = await c.evaluate(`(async () => {
    await loadJsQR();
    const output = await renderSceneCanvas();
    const pixels = output.getContext('2d').getImageData(0,0,output.width,output.height);
    const decoded = jsQR(pixels.data,pixels.width,pixels.height);
    return { width: output.width, height: output.height, data: decoded?.data,
      rawVisible: !document.getElementById('rawContentField').hidden };
  })()`);
  assert.deepEqual(roundtrip, { width: 2048, height: 2048, data: imported, rawVisible: true });
  // Changing output format must change the on-screen artboard too.
  const portrait = await c.evaluate(`(() => {
    setFormat('wallpaper'); drawPreview();
    const r = document.getElementById('artboard').getBoundingClientRect();
    return { ratio: r.width/r.height, expected: designDims().w/designDims().h };
  })()`);
  assert.ok(Math.abs(portrait.ratio - portrait.expected) < .01);
});

test("content tools preserve structured forms, imported Unicode and the selected QR", { timeout: 60_000 }, async (t) => {
  const { srv, port } = await serve();
  const { proc, ws } = await launchChrome(10333 + Math.floor(Math.random() * 500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  await c.send("Page.navigate", { url: `http://127.0.0.1:${port}/` });
  await c.evaluate(`new Promise((resolve, reject) => {
    let tries = 0;
    const timer = setInterval(() => {
      if (document.getElementById('content')?.value) { clearInterval(timer); resolve(); }
      else if (++tries > 100) { clearInterval(timer); reject(Error('editor not ready')); }
    }, 100);
  })`);

  const cases = [
    ["phone", { tfPhoneNumber: "+60 (12) 345-6789" }, "tel:+60123456789"],
    ["sms", { tfSmsNumber: "+60 123456789", tfSmsBody: "A & B" }, "sms:+60123456789?body=A%20%26%20B"],
    ["email", { tfEmailTo: "hi+qr@example.com", tfEmailSubject: "#1", tfEmailBody: "A\nB" }, "mailto:hi+qr@example.com?subject=%231&body=A%0D%0AB"],
    ["wifi", { tfWifiSsid: "Hub", tfWifiHidden: "true" }, "WIFI:T:nopass;S:Hub;H:true;;"],
    ["location", { tfLat: "-3.5", tfLng: "101.2" }, "https://www.google.com/maps/search/?api=1&query=-3.5%2C101.2"],
    ["social", { tfPlatform: "youtube", tfHandle: "@cafe" }, "https://www.youtube.com/@cafe"],
    ["vcard", { tfVcName: "Aina", tfVcOrg: "A, B" }, "BEGIN:VCARD\nVERSION:3.0\nN:Aina;;;;\nFN:Aina\nORG:A\\, B\nEND:VCARD"],
    ["event", { tfEvTitle: "Dinner", tfEvStart: "2026-12-20T18:30", tfEvNotes: "A\nB" }, "BEGIN:VEVENT\nSUMMARY:Dinner\nDTSTART:20261220T183000\nDESCRIPTION:A\\nB\nEND:VEVENT"],
  ];
  for (const [type, fields, expected] of cases) {
    const result = await c.evaluate(`(() => {
      document.querySelector('[data-type="${type}"]').click();
      for (const [key, value] of Object.entries(${JSON.stringify(fields)})) {
        $(key).value = value;
        $(key).dispatchEvent(new Event("input", { bubbles: true }));
      }
      syncContentFromState();
      return [state.data, contentType, checkedPayload().data];
    })()`);
    assert.deepEqual(result, [expected, type, expected]);
  }

  const text = "  你好 • Selamat datang! 😃\nhttps://example.com/one\nhttps://example.com/two";
  const output = await c.evaluate(`(async () => {
    $("addQrBtn").click();
    setContentType("text");
    $("tfTextBody").value = ${JSON.stringify(text)};
    $("tfTextBody").dispatchEvent(new Event("input"));
    const original = codes();
    $("codeTabs").children[0].click();
    if (contentType !== "event") throw Error("Lost the first QR");
    deleteSelection();
    if (state.data !== original[1]) throw Error("Deleted the wrong QR");
    await loadJsQR();
    const png = await renderDesignCanvas(1024, 1024);
    const blob = await new Promise(resolve => png.toBlob(resolve));
    state.data = "temporary";
    await importQrImage(blob);
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="1120"><rect width="1120" height="1120" fill="white"/><g transform="translate(48,48)">' + await codeSvgInner(state.data, 0) + '</g></svg>';
    const vector = new Image();
    vector.src = "data:image/svg+xml," + encodeURIComponent(svg);
    await vector.decode();
    return [original[0], original[1], state.data, decodeImage(vector, 1120)];
  })()`);
  assert.deepEqual(output, [cases.at(-1)[2], text, text, text]);
});

test("named designs and autosave retain logos, multiple codes and unfinished forms", { timeout: 60_000 }, async t => {
  const { srv, port } = await serve();
  const { proc, ws } = await launchChrome(10333 + Math.floor(Math.random() * 500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  const wait = async condition => {
    for (let n = 0; n < 100; n++) {
      try { if (await c.evaluate(condition)) return; } catch (error) {
        if (!/context|defined|initialization/.test(error.message)) throw error;
      }
      await new Promise(resolve => setTimeout(resolve, 80));
    }
    assert.fail("Editor timed out waiting for " + condition);
  };
  await c.send("Page.navigate", { url: 'http://127.0.0.1:' + port + '/' });
  await wait('document.querySelector("#looksStrip .look") && libraryReady && !qrPending');
  await c.evaluate(`(async () => {
    const el = $("content");
    el.value = "https://example.org/one"; el.dispatchEvent(new Event("input"));
    $("addQrBtn").click();
    el.value = "https://example.org/two"; el.dispatchEvent(new Event("input"));
    setFormat("poster");
    const logo = await (await fetch("icon-512.png")).blob();
    const transfer = new DataTransfer();
    transfer.items.add(new File([logo], "logo.png", { type: "image/png" }));
    $("logoInput").files = transfer.files; $("logoInput").dispatchEvent(new Event("change"));
  })()`);
  await wait('state.logo?.length > 8192 && !qrPending');
  const logo = await c.evaluate("state.logo");
  assert.equal(await c.evaluate('"l" in designFields(encodeDesign())'), false, "large logos stay off share links");
  await c.evaluate('$("saveBtn").click(); $("projectName").value = "Posters"; $("projectConfirm").click()');
  await wait('!$("designAction").open && activeProject?.name === "Posters"');
  await c.evaluate('$("libraryBtn").click()');
  await wait('document.querySelector("#projectList .project-open")');
  await c.evaluate('$("newDesign").click()');
  await wait('state.extra.length === 0 && !state.logo && !qrPending');
  await c.evaluate('$("libraryBtn").click()');
  await wait('document.querySelector("#projectList .project-open")');
  await c.evaluate('document.querySelector("#projectList .project-open").click()');
  await wait('!$("designLibrary").open && !qrPending');
  assert.equal(await c.evaluate("state.logo") === logo, true, "restore the exact logo");
  assert.deepEqual(await c.evaluate("[...codes(), state.format]"), ["https://example.org/one", "https://example.org/two", "poster"]);
  await c.evaluate('$("logoClear").click(); histUndo()');
  assert.equal(await c.evaluate("state.logo") === logo, true, "undo restores an uploaded logo");
  await c.evaluate('document.querySelector("[data-type=wa]").click(); $("tfWaPhone").value = "123"; $("tfWaPhone").dispatchEvent(new Event("input"))');
  await wait('!contentReady && $("saveStatus").textContent === "Draft saved"');
  await c.evaluate("window.beforeRefresh = true");
  await c.send("Page.reload");
  await wait('document.querySelector("#looksStrip .look") && libraryReady && !window.beforeRefresh');
  assert.deepEqual(await c.evaluate('[contentType, $("tfWaPhone").value, contentReady]'), ["wa", "123", false]);
  assert.equal(await c.evaluate("state.logo") === logo, true, "autosave restores the exact logo");
});

test("campaign tags, styling, printable exports, and every QR on a board", { timeout: 60_000 }, async t => {
  const {srv,port} = await serve();
  const {proc,ws} = await launchChrome(11000 + Math.floor(Math.random()*500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  await c.send("Page.navigate", { url: 'http://127.0.0.1:' + port + '/' });
  const wait = async condition => {
    for (let i = 0; i < 100; i++) {
      if (await c.evaluate(condition)) return;
      await new Promise(resolve => setTimeout(resolve,100));
    }
    assert.fail("Timed out waiting for " + condition);
  };
  await wait('document.querySelector("#scanBadge.show") !== null');
  const params = await c.evaluate(`(() => {
    $("content").value="https://example.org/menu?table=6#dessert";
    $("content").dispatchEvent(new Event("input"));
    $("campaignBtn").click();
    $("campaignForm").elements.utm_campaign.value = "Café launch";
    $("campaignApply").click();
    document.querySelector('[data-dot="classy-rounded"]').click();
    document.querySelector('[data-eye="square"]').click();
    document.querySelector('[data-scenebg="blend"]').click();
    $("capSize").value = "60"; $("capSize").dispatchEvent(new Event("input"));
    const before = encodeDesign();
    histUndo(); histRedo();
    const url = new URL(state.data);
    return [url.searchParams.get("table"),url.searchParams.get("utm_campaign"),url.hash,
      state.dotType,state.eyeType,state.sceneBg,state.capSize,before === encodeDesign()];
  })()`);
  assert.deepEqual(params, ["6","Café launch","#dessert","classy-rounded","square","blend",60,true]);
  const result = await c.evaluate(`(async () => {
    const capture = URL.createObjectURL;
    let file;
    URL.createObjectURL = blob => { file=blob; return capture.call(URL,blob); };
    const click = HTMLAnchorElement.prototype.click;
    HTMLAnchorElement.prototype.click = () => {};
    try {
      await exportSvg();
      const dom = new DOMParser().parseFromString(await file.text(),"image/svg+xml");
      const node = dom.documentElement.localName;
      const image = new Image(); image.src = capture.call(URL,file); await image.decode();
      const same = decodeImage(image, 800) === state.data;
      await exportCode("png");
      const qr = new Image(); qr.src = capture.call(URL,file); await qr.decode();
      const only = decodeImage(qr,800) === state.data;
      setFormat("sheet");
      await exportPdf();
      const pdf = await file.text();
      return [node,same,only,pdf.startsWith("%PDF-1.4"),pdf.includes("/MediaBox [0 0 595.200 841.920]"),pdf.endsWith("%%EOF\\n")];
    } finally { URL.createObjectURL = capture; HTMLAnchorElement.prototype.click = click; }
  })()`);
  assert.deepEqual(result, ["svg",true,true,true,true,true]);
  await c.evaluate(`setFormat("wide"); $("addQrBtn").click(); $("content").value="QR 2"; composeType(); $("addQrBtn").click();`);
  await wait('document.getElementById("scanBadge").textContent.includes("3/3")');
  await c.evaluate('state.qrPos=[{x:.5,y:.5},{x:.5,y:.5}]; update(false)');
  await wait('document.getElementById("scanBadge").textContent.includes("1, 2")');
  await c.evaluate('$("scanBadge").click(); $("scanFix").click()');
  await wait('document.getElementById("scanBadge").textContent.includes("3/3")');
  assert.equal(await c.evaluate('codes()[1]'),"QR 2");
});

test("mobile bulk export keeps Unicode, handles duplicate names and leaves the design alone", {timeout: 60000}, async t => {
  const {srv,port} = await serve();
  const {proc,ws} = await launchChrome(11500 + Math.floor(Math.random()*500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  await c.send("Emulation.setDeviceMetricsOverride", {mobile:true, width:390, height:844, deviceScaleFactor:1});
  await c.send("Page.navigate", {url: 'http://127.0.0.1:' + port + '/'});
  await c.evaluate(`new Promise((resolve,reject) => {
    let n=0;
    const timer=setInterval(() => {
      if (document.querySelector("#scanBadge.show")) { clearInterval(timer); resolve(); }
      if (++n > 150) { clearInterval(timer); reject(Error("Editor did not load")); }
    },100);
  })`);
  const zip = await c.evaluate(`(async () => {
    const before = encodeDesign();
    $("batchBtn").click();
    $("batchCSV").click();
    const input = $("batchInput");
    input.value = "name,data\\nKL,\\n";
    input.dispatchEvent(new Event("input"));
    const blocked = $("batchRun").disabled;
    input.value = 'name,data\\nKL,"Café, 午餐"\\nKL,https://example.com/check';
    input.dispatchEvent(new Event("input"));
    const click = HTMLAnchorElement.prototype.click;
    try {
      const file = await new Promise((resolve,reject) => {
        const cancel = setTimeout(() => reject(Error($("batchStatus").textContent)),15000);
        HTMLAnchorElement.prototype.click = function() {
          clearTimeout(cancel);
          fetch(this.href).then(r=>r.arrayBuffer()).then(resolve,reject);
        };
        $("batchRun").click();
      });
      const view = new DataView(file);
      const files = [];
      let offset=0;
      while (view.getUint32(offset,true) === 0x04034b50) {
        const size = view.getUint32(offset+18,true);
        const length = view.getUint16(offset+26,true);
        const name = new TextDecoder().decode(new Uint8Array(file,offset+30,length));
        offset += 30 + length + view.getUint16(offset+28,true);
        const img = new Image();
        img.src = URL.createObjectURL(new Blob([file.slice(offset,offset+size)], {type:"image/png"}));
        await img.decode();
        files.push([name,decodeImage(img,768) || decodeImage(img,1024)]);
        offset += size;
      }
      return [blocked, files, before === encodeDesign(), document.documentElement.scrollWidth <= innerWidth];
    } finally { HTMLAnchorElement.prototype.click = click; }
  })()`);
  assert.deepEqual(zip, [true, [["01-KL.png","Café, 午餐"],["02-KL.png","https://example.com/check"]],true,true]);
});

test("the look gallery previews independently and keeps the user's caption and content", {timeout:60000}, async t => {
  const {srv,port} = await serve();
  const {proc,ws} = await launchChrome(12000 + Math.floor(Math.random()*500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  await c.send("Emulation.setDeviceMetricsOverride", {mobile:true,width:390,height:844,deviceScaleFactor:1});
  await c.send("Page.navigate", {url:"http://127.0.0.1:" + port + "/?look=orchard&caption=Kedai&data=https://example.com/menu"});
  await c.evaluate(`new Promise((resolve,reject) => {
    let n=0;
    const timer=setInterval(() => {
      if (document.querySelector("#scanBadge.show")) { clearInterval(timer); resolve(); }
      if (++n > 150) { clearInterval(timer); reject(Error("Editor did not load")); }
    },100);
  })`);
  const gallery = await c.evaluate(`(() => {
    const initial = encodeDesign();
    $("mobileLooks").click();
    const dialog = $("lookGallery");
    const active = dialog.querySelector(".active").dataset.theme;
    const counts = {};
    for (const button of dialog.querySelectorAll("[data-filter]")) {
      button.click();
      counts[button.dataset.filter] = dialog.querySelectorAll(".look:not([hidden])").length;
    }
    dialog.querySelector('[data-filter="illustration"]').click();
    const intact = initial === encodeDesign();
    dialog.querySelector('[data-theme="bunga"]').click();
    const after = [state.texture,state.data,state.caption,dialog.open];
    histUndo();
    const restored = initial === encodeDesign();
    histRedo();
    return {active,counts,intact,after,restored,redo:state.texture};
  })()`);
  assert.deepEqual(gallery,{active:"orchard",counts:{all:108,illustration:88,palette:12,occasion:8},
    intact:true,after:["bunga","https://example.com/menu","Kedai",false],restored:true,redo:"bunga"});
  await c.send("Emulation.setDeviceMetricsOverride", {mobile:false,width:1440,height:900,deviceScaleFactor:1});
  const desktop = await c.evaluate(`new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => {
    $("allLooks").click();
    const grid = $("lookGrid");
    const count = grid.querySelectorAll(".look:not([hidden])").length;
    grid.querySelector('[data-theme="malam"]').click();
    resolve([count,$("looksStrip").querySelector(".active").dataset.theme,state.caption,state.data]);
  })))`);
  assert.deepEqual(desktop,[108,"malam","Kedai","https://example.com/menu"]);
});

test("app themes persist separately from artwork, saved projects and share URLs", {timeout:60000}, async t => {
  const {srv,port} = await serve();
  const {proc,ws} = await launchChrome(12500 + Math.floor(Math.random()*500));
  const c = cdp(ws); await c.ready;
  t.after(() => { c.close(); proc.kill(); srv.close(); });
  const url = "http://127.0.0.1:"+port+"/?look=malam";
  const ready = () => c.evaluate(`new Promise((resolve,reject) => {
    let count=0;
    const timer=setInterval(() => {
      if (document.querySelector("#scanBadge.show")) { clearInterval(timer); resolve(); }
      if (++count > 150) { clearInterval(timer); reject(Error("Editor did not load")); }
    },100);
  })`);
  await c.send("Page.navigate",{url});
  await ready();
  const checks = await c.evaluate(`(() => {
    const root = document.documentElement;
    const start = [root.dataset.ui, state.texture];
    const image = $("artboard").toDataURL();
    const project = encodeDesign(), history = histPos;
    $("themeBtn").click();
    const choices = [...$("themeChoices").querySelectorAll("button")];
    const colors = choices.map(choice => {
      choice.click();
      const selected = $("themeChoices").querySelectorAll('[aria-pressed="true"]');
      if (selected.length !== 1 || selected[0] !== choice) throw Error("Wrong active theme");
      return getComputedStyle(document.querySelector("header")).backgroundColor;
    });
    $("themeDialog").close();
    drawPreview(false);
    return [start,new Set(colors).size,root.dataset.ui,state.texture,
      histPos===history,encodeDesign()===project,image===$("artboard").toDataURL()];
  })()`);
  assert.deepEqual(checks,[["durian","malam"],6,"midnight","malam",true,true,true]);
  await c.send("Emulation.setDeviceMetricsOverride",{mobile:true,width:390,height:844,deviceScaleFactor:1});
  await c.send("Page.navigate",{url:url.replace("malam","tropika")});
  await ready();
  const restored = await c.evaluate(`(() => {
    const root = document.documentElement;
    const theme = root.dataset.ui, scheme = getComputedStyle(root).colorScheme;
    $("themeBtn").click();
    const box = $("themeDialog").getBoundingClientRect();
    $("themeDialog").querySelector('[data-palette="linen"]').click();
    return [theme,scheme,state.texture,box.left>=0 && box.right<=innerWidth,
      root.dataset.ui,localStorage.getItem("qrd_ui_theme"),root.scrollWidth<=innerWidth];
  })()`);
  assert.deepEqual(restored,["midnight","dark","tropika",true,"linen","linen",true]);
});

// Exercise the shipped files from a real origin. Going offline must leave both
// the gallery and lazy-loaded PDF reader available, without caching QR data.
test("offline tools, editable layers and collection exports", {timeout:90_000}, async t=>{
  const {srv,port}=await serve({prettyUrls:true});
  const {proc,ws}=await launchChrome(14800+Math.floor(Math.random()*500));
  const c=cdp(ws); await c.ready;
  t.after(()=>{c.close();proc.kill();srv.close();});
  const url="http://127.0.0.1:"+port+"/";
  const ready=`new Promise((resolve,reject)=>{
    let tries=0;
    const timer=setInterval(()=>{
      if(window.openStudio && !qrPending && qrImgs[0]) {clearInterval(timer);resolve(true);}
      else if(++tries>150){clearInterval(timer);reject(Error("No rendered design"));}
    },100);
  })`;
  await c.send("Page.navigate",{url});
  await c.evaluate(ready);
  await c.evaluate("navigator.serviceWorker.ready.then(()=>true)");
  assert.equal(await c.evaluate("caches.match(location.origin+'/').then(r=>r?.ok && !r.redirected)"),true);
  const repeat = await c.send("Page.navigate",{url});
  assert.ifError(repeat.errorText);
  await c.evaluate(ready);
  await c.send("Network.enable");
  await c.send("Network.emulateNetworkConditions",{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0});
  const offline = await c.send("Page.navigate",{url:url+"?data=offline-check-123"});
  assert.ifError(offline.errorText);
  await c.evaluate(ready);
  const check=await c.evaluate(`(async()=>{
    const delay=ms=>new Promise(r=>setTimeout(r,ms));
    async function until(fn) {
      for(let i=0;i<250;i++) {if(fn())return;await delay(60);}
      throw Error("Timed out. "+$("studioMessage").textContent+" "+$("projectError").textContent);
    }
    const files=(await Promise.all((await caches.keys()).map(async key=>(await caches.open(key)).keys()))).flat();
    const privateFile=files.some(f=>f.url.includes("?")||f.url.includes("/studio/")||f.url.includes("/q/"));
    openStudio("templates");
    $("lookSubject").value="malaysia"; $("lookSubject").onchange();
    const count=$("lookGrid").querySelectorAll(".look:not([hidden])").length;
    $("lookGallery").close();
    openStudio("finish");
    await until(()=>document.querySelector("#studioBody select"));
    const selects=$("studioBody").querySelectorAll("select");
    selects[0].value="ribbon";
    selects[1].value="radial";
    selects[1].dispatchEvent(new Event("input",{bubbles:true}));
    const press=t=>[...$("studioBody").querySelectorAll("button")].find(b=>b.textContent===t).click();
    press("Add color"); await delay(30); press("Apply design");
    await until(()=>!$("studioDialog").open);
    state.texts.push({x:.2,y:.24,t:"Hello",s:.04,f:"Urbanist",c:"#123456"});
    update(false);
    openStudio("layers");
    await until(()=>document.querySelector(".layer-name"));
    document.querySelector('[aria-label="Hide · Hello"]').click();
    await delay(60); press("Apply layers");
    await until(()=>!$("studioDialog").open);
    const copy=projectSnapshot();
    const original=encodeDesign();
    const fields=designFields(original);
    const valid=validSnapshot(copy);
    const bad={...fields,L:{hidden:["qr0"],order:[],locked:[]}};
    const rejectsHidden=!SHARE_FIELDS.layers.ok(bad.L);
    const savedBlob=saveBlob;
    let doc,archive;
    try {
      saveBlob=b=>{doc=b;};
      await exportPdf();
      openStudio("pdf");
      await until(()=>document.querySelector("#studioBody input[type=file]"));
      const reader=$("studioBody").querySelector("input");
      const transfer=new DataTransfer();
      transfer.items.add(new File([doc],"design.pdf",{type:"application/pdf"}));
      reader.files=transfer.files;reader.dispatchEvent(new Event("change"));
      await until(()=>document.querySelector(".pdf-result"));
      await until(()=>!reader.disabled);
      const decoded=document.querySelector(".pdf-result p").textContent;
      $("studioDialog").close();
      $("saveBtn").click();
      $("projectName").value="Archived copy";
      $("projectConfirm").click();
      await until(()=>!$("designAction").open);
      $("libraryBtn").click();
      await until(()=>libraryItems.length>0);
      saveBlob=b=>{archive=b;};
      await downloadArtwork(libraryItems);
      const bytes=new Uint8Array(await archive.arrayBuffer());
      return {count,privateFile,decoded,valid,rejectsHidden,frame:state.frame,gradient:state.sceneBg,
        stops:state.gradientStops.length,hidden:state.layers.hidden,zip:[bytes[0],bytes[1]],unchanged:original===encodeDesign()};
    } finally {saveBlob=savedBlob;}
  })()`);
  assert.deepEqual(check,{count:14,privateFile:false,decoded:"offline-check-123",valid:true,rejectsHidden:true,
    frame:"ribbon",gradient:"radial",stops:1,hidden:["text0"],zip:[80,75],unchanged:true});
});
