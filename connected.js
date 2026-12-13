// Optional online tools. Loading this script makes no requests.
(() => {
  "use strict";
  const keyName = "qrdurian.workspace.v1";
  const local = origin => ["127.0.0.1","localhost","[::1]"].includes(new URL(origin).hostname);
  function serverOrigin(value) {
    let url;
    try { url = new URL(value); } catch {}
    if (!url || url.username || url.password || url.href !== url.origin + "/" ||
        !(url.protocol === "https:" || (url.protocol === "http:" && local(url)))) {
      throw Error("Enter an HTTPS server address without a path, or use localhost.");
    }
    return url.origin;
  }
  const validKey = key => typeof key === "string" && /^[\w-]{32,128}$/.test(key);
  let session, remembered = false;
  try {
    const saved = JSON.parse(localStorage.getItem(keyName));
    if (validKey(saved?.key)) {
      session = {origin:serverOrigin(saved.origin),key:saved.key,publicUrl:serverOrigin(saved.publicUrl)};
      remembered = true;
    }
  } catch {}
  async function api(route,method = "GET",body,auth = session) {
    if (!auth) throw Error("Connect your workspace in Online tools first.");
    let res, result;
    try {
      res = await fetch(auth.origin + "/studio/v1/" + route, {
        method, credentials:"omit", redirect:"error", cache:"no-store", referrerPolicy:"no-referrer",
        headers:{Authorization:"Bearer " + auth.key, ...(body && {"Content-Type":"application/json"})},
        body:body && JSON.stringify(body), signal:AbortSignal.timeout(method === "GET" ? 10000 : 30000)
      });
      result = await res.json();
    } catch {
      throw Error("Couldn’t reach the workspace. Check the server address, network and editor permissions.");
    }
    if (!res.ok) throw Error(result?.error || "Workspace request failed.");
    return result;
  }
  window.connectedReady = () => !!session;
  window.connectedDesign = async prompt => {
    const result = await api("design","POST",{prompt});
    if (![result?.ink,result?.paper,result?.background].every(x=>typeof x==="string" && /^#[0-9a-f]{6}$/i.test(x)) ||
        typeof result.name !== "string" || result.name.length>40 || typeof result.caption !== "string" ||
        result.caption.length>50) throw Error("Invalid palette.");
    return result;
  };
  const kinds = {links:"Dynamic links",pages:"Link pages",stores:"App stores",files:"Documents"};
  const tabs = {...kinds,analytics:"Scans",workspace:"Shared designs",settings:"Connection"};
  const tips = {
    links:"Change the destination after printing. The QR address stays the same.",
    pages:"Give people a menu of links to choose from with one scan.",
    stores:"Send iPhone and Android users to different stores and everyone else to your website.",
    files:"Publish a PDF or document. Replace it later without changing the printed code.",
    analytics:"See visits over time, devices and approximate countries for your published codes.",
    workspace:"Pass designs between devices and edit with teammates using one private workspace key.",
    settings:"Connect to a private server for editable links, QR pages, scan counts and shared designs."
  };
  const esc = x=>String(x ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
  const dlg = document.createElement("dialog");
  dlg.id = "connectedStudio";
  dlg.setAttribute("aria-labelledby","coTitle");
  dlg.innerHTML = `<div class="co-head"><div><small>QR Durian</small><h2 id="coTitle">Online tools</h2></div>
    <button type="button" aria-label="Close online tools" data-co="close">×</button></div>
    <nav aria-label="Online tools">${Object.entries(tabs).map(([key,name])=>
      `<button type="button" data-co="tab" data-id="${key}">${name}</button>`).join("")}</nav>
    <div class="co-scroll"><div class="co-view"></div></div><div class="co-status" role="status"></div>`;
  document.body.append(dlg);
  const find = s=>dlg.querySelector(s);
  const view = find(".co-view"), status = find(".co-status");
  let tab, busy = false, links = [], projects = [], editing, selected;
  const revisions = new Map();
  // A link belongs only to this open editor draft. Named saves can opt into
  // pushing an update. Autosaves, opening another project and Save as copy never do.
  let linked = null;
  window.linkedDesign = () => linked;
  window.bindSharedDesign = row => {
    linked = row && session ? {id:row.id,name:row.name,version:row.version,enabled:false} : null;
  };
  window.syncSharedDesign = async (snapshot,enabled) => {
    if (!linked) return "";
    linked.enabled=enabled;
    if (!enabled) return "";
    const target=linked;
    const row=await api("projects/"+target.id,"PUT",{
      name:target.name,version:target.version,snapshot:portableSnapshot(snapshot)
    });
    checkRow(row);
    if (linked===target) {
      target.version=row.version;
      revisions.set(row.id,row.version);
    }
    return " Synced team version "+row.version+".";
  };
  const publicURL = row=>session.publicUrl + "/q/" + row.id;
  const btn = (action,title,id="",cls="")=>`<button type="button" class="${cls}" data-co="${action}" data-id="${esc(id)}">${title}</button>`;
  const field = (label,name,value="",type="text",extra="required maxlength=80")=>
    `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
  const web = (label,name,value)=>field(label,name,value,"url",'required maxlength="2048" placeholder="https://…"');
  function note(message="",error=false) {
    status.textContent = message;
    status.classList.toggle("co-error",error);
  }
  async function task(fn) {
    if (busy) return;
    busy = true;
    note("Working…");
    dlg.setAttribute("aria-busy","true");
    try {
      await fn();
      if (status.textContent === "Working…") note();
    } catch(e) { note(e.message,true); }
    finally { busy = false; dlg.removeAttribute("aria-busy"); }
  }
  function settings() {
    if (session) {
      view.innerHTML = `<div class="co-tint"><h3>Connected</h3><p>${esc(session.origin)}</p>
        <p>${remembered?"This browser remembers your key.":"The key stays in this tab until you reload."}</p>
        ${btn("disconnect","Disconnect & forget key")}</div>
        <h3>Working with others</h3><p>Share the server address and workspace key privately with trusted editors. Each can edit or delete every shared item. Changes appear when you refresh a list or open it again.</p>
        <p>Only published links and files are public. Shared designs require the key. Local drafts stay on this device.</p>`;
      return;
    }
    const origin = location.protocol.startsWith("http") ? location.origin : "http://127.0.0.1:8091";
    view.innerHTML = `<form data-co-form="connect" autocomplete="off">
      <div class="co-tint"><h3>${tabs[tab]}</h3><p>${tips[tab]}</p></div>
      <h3>Connect a workspace</h3>
      ${field("Trusted server address","origin",origin,"url","required")}
      ${field("Private workspace key","key","","password",'required maxlength="128" autocomplete="off"')}
      <label class="co-check"><input type="checkbox" name="remember"> Remember the key on this device</label>
      <p>Only use a server you trust. Anyone with the key can read, edit and delete shared items. Remembering it saves the key in this browser.</p>
      <button type="submit" class="co-primary">Connect</button>
      <details><summary>How do I get a key?</summary>
      <p>Ask the workspace owner for your server address and key. To host your own, run <code>node server/run.mjs</code> in the QR Durian source folder with Node 22.13 or newer. The terminal shows where to find your key.</p>
      <p>Open the editor on that server. Set up a permanent HTTPS address before printing. See <code>server/README.md</code> for instructions.</p></details></form>`;
  }
  async function connect(form) {
    const origin = serverOrigin(form.get("origin").trim()), key = form.get("key").trim();
    if (!validKey(key)) throw Error("Paste the full private key from the workspace owner.");
    const meta = await api("connect","GET",undefined,{origin,key});
    const auth = {origin,key,publicUrl:serverOrigin(meta.publicUrl)};
    remembered = !!form.get("remember");
    if (remembered) localStorage.setItem(keyName,JSON.stringify(auth));
    session = auth;
    if (tab === "settings") tab = "links";
    await show(tab);
    note("Workspace connected.");
  }
  function localTime(ms) {
    if (!ms) return "";
    return new Date(ms-new Date(ms).getTimezoneOffset()*60000).toISOString().slice(0,16);
  }
  function pageRow(item={}) {
    return `<div class="co-page-link">${field("Button text","label",item.name)}${web("Website","target",item.url)}
      <button type="button" data-co="remove" aria-label="Remove this page link">×</button></div>`;
  }
  function linkForm(row) {
    editing = row;
    const data = row || {};
    const editorURL = websiteLink();
    const canUseEditor = !row && editorURL && !editorURL.username && !editorURL.password &&
      !(editorURL.origin===session.publicUrl && editorURL.pathname.startsWith("/q/"));
    const byKind = {
      links:()=>web("Destination","url",data.url)+(canUseEditor?btn("prefill","Use current QR link"):""),
      pages:()=>`<div class="co-page-list">${(data.items || [{}]).map(pageRow).join("")}</div>${btn("add","＋ Add a link")}`,
      stores:()=>web("iPhone and iPad","ios",data.ios)+web("Android","android",data.android)+web("Other devices","url",data.url),
      files:()=>`<label>${row?"Replace "+esc(row.filename)+" (optional)":"Choose a document"}
        <input type="file" name="doc" accept=".pdf,.docx,.pptx,.xlsx,.odt,.txt,.csv" ${row?"":"required"}></label>
        <p>PDF, DOCX, PPTX, XLSX, ODT, TXT or CSV · Up to 10 MB</p>`
    };
    return `<form class="co-card" data-co-form="publish">
      <h3>${row?"Edit · "+esc(row.name):tabs[tab]}</h3><p>${tips[tab]}</p>
      ${field(tab==="pages"?"Page title":"Name","name",data.name)}
      ${byKind[tab]()}
      <details ${data.start || data.end?"open":""}><summary>Countdown and expiry</summary>
        <div class="co-grid">${field("Opens","start",localTime(data.start),"datetime-local","")}
        ${field("Expires","end",localTime(data.end),"datetime-local","")}</div>
        <p>In your local time. Visitors see a countdown until opening. Leave either blank for no limit.</p></details>
      <p>Anyone with this address can access the published content. Active visits count toward scan totals.</p>
      <div class="co-actions"><button type="submit" class="co-primary">${row?"Save changes":"Publish link"}</button>
        ${row && tab!=="files"?'<button type="submit" value="copy">Publish a copy</button>':""}
        ${row?btn("cancel","Cancel"):""}</div></form>`;
  }
  function listLinks(rows,active) {
    return rows.map(row=>{
      const badge = row.end && row.end<=Date.now() ? "Expired" : row.start && row.start>Date.now() ? "Scheduled" : "Live";
      return `<div class="co-card ${active===row.id?"co-tint":""}"><div class="co-between">
        <h3>${esc(row.name)}</h3><small>${badge}</small></div>
        <a href="${esc(publicURL(row))}" target="_blank" rel="noreferrer">${esc(publicURL(row))}</a>
        <div class="co-actions">${btn("use","Use in QR",row.id,"co-primary")}${btn("copy","Copy",row.id)}
        ${btn("edit","Edit",row.id)}${btn("stats","Scans",row.id)}${btn("delete","Delete",row.id,"co-delete")}</div></div>`;
    }).join("");
  }
  function destinations(active) {
    const rows = links.filter(r=>r.kind===tab);
    view.innerHTML = `${local(session.publicUrl)?'<p class="co-warn">Local preview only. A printed code needs a permanent public address.</p>':""}
      ${active ? listLinks(rows.filter(r=>r.id===active),active) : ""}
      ${linkForm(editing)}
      <div class="co-between"><h3>Published · ${rows.length}</h3>${btn("reload","Refresh")}</div>
      ${listLinks(rows.filter(r=>r.id!==active))}`;
    find(".co-scroll").scrollTop = 0;
  }
  async function publish(form,copy) {
    const data = {name:form.get("name"),kind:tab,version:editing?.version};
    for (const key of ["start","end"]) data[key] = form.get(key)?new Date(form.get(key)).getTime():null;
    for (const key of ["url","ios","android"]) if (form.has(key)) data[key] = form.get(key);
    if (tab === "pages") {
      const names = form.getAll("label");
      data.items = form.getAll("target").map((url,i)=>({url,name:names[i]}));
    }
    const doc = form.get("doc");
    if (doc?.name) {
      if (!doc.size || doc.size>10*1024*1024) throw Error("Choose a nonempty document up to 10 MB.");
      data.filename = doc.name;
      data.file = await new Promise((resolve,reject)=>{
        const reader = new FileReader();
        reader.onerror = ()=>reject(Error("Couldn’t read the document."));
        reader.onload = ()=>resolve(reader.result.split(",")[1]);
        reader.readAsDataURL(doc);
      });
    }
    const row = editing && !copy ? await api("links/"+editing.id,"PUT",data) : await api("links","POST",data);
    checkRow(row);
    links = [row,...links.filter(r=>r.id!==row.id)];
    note(editing && !copy?"Changes saved. The QR address stays the same.":"Published. Choose Use in QR to place this address in the editor.");
    editing = null;
    destinations(row.id);
  }

  function checkRow(row) {
    if (!row || !/^[\w-]{20}$/.test(row.id) || !Number.isSafeInteger(row.version) || typeof row.name !== "string") {
      throw Error("Couldn’t read workspace data. Check the server version.");
    }
  }
  function shared() {
    const name = activeProject?.name || draftName || "Untitled design";
    view.innerHTML = `<form class="co-card" data-co-form="share">
      <h3>Share the current design</h3><p>${tips.workspace}</p>
      ${field("Shared name","name",name,"text",'required maxlength="64"')}
      <p>Uploading includes logos and all QR content, even passwords. Every editor with the key can access it.</p>
      <button type="submit" class="co-primary">Upload a new copy</button></form>
      <div class="co-between"><h3>Shared designs · ${projects.length}</h3>${btn("reload","Refresh")}</div>
      <p>Open a design to edit a local draft. Choose Save to enable sync for this design in this tab. Save as copy always stays local. Refresh for changes from others.</p>
      ${projects.map(row=>`<div class="co-card"><h3>${esc(row.name)}</h3>
        <small>Version ${row.version} · ${esc(new Date(row.updated).toLocaleString())}</small>
        <div class="co-actions">${btn("open","Open",row.id,"co-primary")}
          ${revisions.has(row.id) ? btn("replace","Replace with current",row.id):""}
          ${btn("delete","Delete",row.id,"co-delete")}</div></div>`).join("")}`;
  }
  async function upload(name,row) {
    const snapshot = portableSnapshot(projectSnapshot());
    if (!contentReady || qrOverflow || !validSnapshot(snapshot)) throw Error("Finish or shorten the QR content before sharing.");
    if (row && !confirm(`Replace “${row.name}” for everyone with the current design, including logos and all QR data?`)) return;
    const data = {name,snapshot,version:revisions.get(row?.id)};
    const updated = row ? await api("projects/"+row.id,"PUT",data) : await api("projects","POST",data);
    checkRow(updated);
    projects = [updated,...projects.filter(p=>p.id!==updated.id)];
    revisions.set(updated.id,updated.version);
    window.bindSharedDesign(updated);
    shared();
    note("Shared as version "+updated.version+". Use Save to turn on sync for this design.");
  }
  async function openProject(id) {
    const row = await api("projects/"+id);
    checkRow(row);
    let snap;
    try {
      if (!validProjectName(row.name)) throw Error();
      snap = await importSnapshot(row.snapshot);
    } catch { throw Error("Couldn’t open this design. Check that all editors use the same app version."); }
    revisions.set(row.id,row.version);
    dlg.close();
    switchDesign(snap,null,row.name,false,row);
  }
  function meter(title,data) {
    const rows = Object.entries(data);
    const max = Math.max(1,...rows.map(([,count])=>count));
    return `<div class="co-card"><h3>${title}</h3>
      ${rows.map(([label,count])=>`<div class="co-stat"><span>${esc(label)}</span>
        <progress value="${Number(count)}" max="${max}"></progress><b>${Number(count)}</b></div>`).join("")}</div>`;
  }
  async function analytics(id) {
    selected = links.find(row=>row.id===id) || links[0];
    if (!selected) {
      view.innerHTML = `<h3>Scan activity</h3><p>Publish a link first to see its visits here.</p>${btn("tab","Create a link","links","co-primary")}`;
      return;
    }
    const metrics = await api("links/"+selected.id+"/stats");
    view.innerHTML = `<label>Published destination<select aria-label="Published destination">
      ${links.map(row=>`<option value="${row.id}" ${row.id===selected.id?"selected":""}>${esc(row.name)} · ${esc(kinds[row.kind])}</option>`).join("")}</select></label>
      <div class="co-tint"><div class="co-between"><h3><strong>${Number(metrics.hits)}</strong> total visits</h3>
        ${btn("reload","Refresh")}</div>
        <p>Includes repeat visits, link previews and bots. Requests before opening or after expiry are excluded.</p></div>
      ${metrics.hits?meter("Daily visits · UTC",metrics.days)+meter("Devices",metrics.devices)+meter("Approximate countries",metrics.countries):
      "<p>Scan the published QR or open the link, then refresh to see the first visit.</p>"}
      <p>Countries appear only when the server receives location data from a trusted proxy. Scan totals contain no IP addresses.</p>
      ${btn("edit","Edit destination",selected.id)}`;
  }
  function highlight() {
    for (const button of dlg.querySelectorAll("nav button")) {
      button.setAttribute("aria-pressed",button.dataset.id===tab);
    }
  }
  async function show(section,id) {
    tab = Object.hasOwn(tabs,section) ? section : "links";
    highlight();
    editing = null;
    find(".co-scroll").scrollTop = 0;
    if (tab==="settings" || !session) return settings();
    view.innerHTML = "";
    if (tab==="workspace") {
      projects = await api("projects");
      projects.forEach(checkRow);
      shared();
    } else {
      links = await api("links");
      links.forEach(checkRow);
      if (tab==="analytics") await analytics(id);
      else destinations();
    }
  }
  async function erase(row) {
    const project = tab==="workspace";
    const warning = project ? "This removes the shared copy for every editor." :
      "Printed codes using this address will stop working. Its scan history and any document will be deleted.";
    if (!confirm(`Delete “${row.name}”? ${warning}`)) return;
    await api((project?"projects/":"links/")+row.id,"DELETE",{version:row.version});
    revisions.delete(row.id);
    await show(tab);
    if (project && linked?.id===row.id) linked=null;
    note("Deleted.");
  }
  function action(key,id,button) {
    const row = (tab==="workspace"?projects:links).find(r=>r.id===id);
    switch (key) {
      case "close": return dlg.close();
      case "tab": {
        if (!session && find('[data-co-form="connect"]')) {
          tab = id;
          highlight();
          find(".co-tint h3").textContent = tabs[tab];
          find(".co-tint p").textContent = tips[tab];
          return;
        }
        return show(id);
      }
      case "disconnect":
        if (remembered) localStorage.removeItem(keyName);
        session = editing = selected = null;
        remembered = false;
        projects = []; links = [];
        linked=null;
        revisions.clear();
        return show("settings");
      case "reload": return show(tab,selected?.id);
      case "open": return openProject(id);
      case "replace": return upload(row.name,row);
      case "delete": return erase(row);
      case "stats": return show("analytics",id);
      case "edit":
        if (!Object.hasOwn(kinds,row.kind)) throw Error("Check your app version.");
        tab = row.kind;
        highlight();
        editing = row;
        destinations();
        find('input[name="name"]').focus();
        return;
      case "cancel":
        editing = null;
        return destinations();
      case "add":
        if (find(".co-page-list").children.length>=12) throw Error("A page holds up to 12 links.");
        find(".co-page-list").insertAdjacentHTML("beforeend",pageRow());
        find(".co-page-list").lastElementChild.querySelector("input").focus();
        return;
      case "remove":
        if (find(".co-page-list").children.length===1) throw Error("Keep at least one link on this page.");
        return button.closest(".co-page-link").remove();
      case "copy":
        if (!navigator.clipboard) throw Error("Select and copy the address directly.");
        return navigator.clipboard.writeText(publicURL(row)).then(()=>note("Link copied."));
      case "prefill":
        find('[name="url"]').value = websiteLink().href;
        find('[name="url"]').focus();
        return;
      case "use":
        dlg.close();
        setContentTab("link");
        showContentType("link");
        $("content").value = publicURL(row);
        composeType();
        openSheet("content");
        return;
    }
  }
  dlg.onkeydown = e=>e.stopPropagation();
  dlg.oncancel = e=>{ if (busy) e.preventDefault(); };
  dlg.onclose = ()=>{ if (!dlg.open) view.replaceChildren(); };
  dlg.onclick = e=>{
    const button = e.target.closest("[data-co]");
    if (button) task(()=>action(button.dataset.co,button.dataset.id,button));
  };
  dlg.onchange = e=>{
    if (tab==="analytics" && e.target.matches("select")) task(()=>analytics(e.target.value));
  };
  dlg.onsubmit = e=>{
    e.preventDefault();
    const form = new FormData(e.target);
    task(()=>{
      switch(e.target.dataset.coForm) {
        case "connect": return connect(form);
        case "publish": return publish(form,e.submitter?.value==="copy");
        case "share": return upload(form.get("name"));
      }
    });
  };
  window.openConnected = section=>{
    if (!dlg.open) dlg.showModal();
    task(()=>show(section));
  };
})();
