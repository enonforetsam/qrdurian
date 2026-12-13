// Local tools share the editor's drawing, undo, storage and export paths.
(() => {
  "use strict";
  const dialog=$("studioDialog"), body=$("studioBody"), status=$("studioMessage");
  const groups = [
    ["Design",[
      ["templates","layout-grid","Templates","108 designs to explore"],
      ["kits","palette","Brand kits","Logos, colors & recent styles"],
      ["finish","frame","Frames & gradients","Borders, ribbons & color stops"],
      ["layers","layers","Layers","Reorder, lock, align & hide"],
      ["preview","gallery-horizontal","Mockups","Products or your own photo"],
      ["ideas","sparkles","Design assistant","Describe a look or ask AI"]
    ]],
    ["QR tools",[
      ["compare","scan-line","Compare & repair","Test readability at three sizes"],
      ["pdf","file-search","Read a PDF","Extract codes from every page"],
      ["business","contact","Business card","Contact QR, artwork & vCard"],
      ["social","at-sign","Social profiles","Instagram, TikTok & more"],
      ["bulk","sheet","Bulk create","Turn a CSV into a ZIP"],
      ["offline","monitor-down","Offline access","Install this app"]
    ]],
    ["Connected tools",[
      ["links","link","Dynamic links","Edit, schedule & expire"],
      ["pages","list","Link pages","One code, many destinations"],
      ["stores","smartphone","App stores","iPhone & Android routing"],
      ["files","file-up","Document QR","Publish a PDF or file"],
      ["analytics","chart-no-axes-combined","Scan analytics","Devices, dates & regions"],
      ["workspace","users","Team workspace","Share & sync designs"],
      ["settings","settings-2","Connection","Manage your server"]
    ]]
  ];
  const entries=groups.flatMap(g=>g[1]);
  let generation=0, cleanup;
  function message(value="") { status.textContent=value; }
  function el(tag,cls,text) {
    const n=document.createElement(tag);
    if(cls) n.className=cls;
    if(text!=null) n.textContent=text;
    return n;
  }
  function canvasFor(w,h) {
    const c=el("canvas"); c.width=Math.max(1,Math.round(w)); c.height=Math.max(1,Math.round(h));
    return c;
  }
  function run(fn) {
    const id=generation;
    Promise.resolve().then(fn).catch(err=>{
      if (id===generation && dialog.open) message(err?.message || "That didn’t work. Try again with a different file.");
    });
  }
  function button(label,fn,cls="",icon="") {
    const b=el("button",cls);
    if(icon) { const i=el("i"); i.dataset.lucide=icon; b.append(i); }
    b.append(label); b.type="button"; b.onclick=()=>run(fn);
    return b;
  }
  function icons() { lucide.createIcons({attrs:{"aria-hidden":"true"}}); }
  function field(label,node) {
    const wrap=el("label","studio-field",label);
    wrap.append(node); return wrap;
  }
  function input(type,value) {
    const n=el("input"); n.type=type;
    if(value!==undefined) n.value=value;
    return n;
  }
  function select(options,current) {
    const n=el("select");
    for (const [v,t] of Object.entries(options)) n.add(new Option(t,v));
    if(current!==undefined) n.value=current;
    return n;
  }
  function row(...items) { const n=el("div","studio-row"); n.append(...items); return n; }
  function note(t) { return el("p","studio-note",t); }
  function finish() { cleanup?.(); cleanup=null; generation++; }
  function openStudio(key="home") {
    finish();
    if ($("scanDialog").open) $("scanDialog").close();
    const external = groups[2][1].some(e=>e[0]===key);
    if(external || ["templates","bulk","business","social"].includes(key)) {
      dialog.close();
      if(external) {
        if (window.openConnected) window.openConnected(key);
        else projectNotice("The connection tools could not load. Refresh this page.");
      } else if (key==="templates") $("allLooks").click();
      else if (key==="bulk") $("batchBtn").click();
      else {
        openSheet("content"); setContentTab("link");
        setContentType(key==="business"?"vcard":"social");
        $(key==="business"?"tfVcName":"tfPlatform").focus();
      }
      return;
    }
    body.replaceChildren(); message();
    $("studioBack").hidden=key==="home";
    $("studioTitle").textContent=entries.find(e=>e[0]===key)?.[2] || "Studio tools";
    dialog.dataset.view=key;
    if(!dialog.open) dialog.showModal();
    run(async()=>{
      await ({home,kits,finish:finishes,layers,preview,compare,pdf,ideas,offline})[key]();
      icons();
    });
    body.scrollTop=0;
    (key==="home" ? $("studioClose") : $("studioBack")).focus({preventScroll:true});
  }
  window.openStudio=openStudio;
  function home() {
    for(const [title,tools] of groups) {
      const heading=el("h3","",title);
      if(tools===groups[2][1]) heading.append(el("small","",window.connectedReady?.()?"Connected":"Optional server"));
      const grid=el("div","studio-grid");
      for(const [key,icon,name,detail] of tools) {
        const b=button("",()=>openStudio(key),"studio-tile",icon);
        b.dataset.launch=key;
        const label=el("span","",name);
        label.append(el("small","",detail)); b.append(label); grid.append(b);
      }
      body.append(heading,grid);
    }
  }
  $("studioBack").onclick=()=>openStudio();
  $("studioClose").onclick=()=>dialog.close();
  dialog.addEventListener("keydown",e=>e.stopPropagation());
  dialog.addEventListener("click",e=>{ if(e.target===dialog && (e.clientX<dialog.getBoundingClientRect().left || e.clientX>dialog.getBoundingClientRect().right || e.clientY<dialog.getBoundingClientRect().top || e.clientY>dialog.getBoundingClientRect().bottom)) dialog.close(); });
  dialog.addEventListener("close",()=>{ if(!dialog.open) { finish(); body.replaceChildren(); } });
  document.querySelectorAll("[data-studio]").forEach(b=>b.addEventListener("click",()=>openStudio(b.dataset.studio)));
  const contrast=(a,b)=>{
    const lum=h=>h.slice(1).match(/../g).map(s=>parseInt(s,16)/255)
      .reduce((n,v,i)=>n+(.04045>=v?v/12.92:((v+.055)/1.055)**2.4)*[.2126,.7152,.0722][i],0);
    const x=lum(a),y=lum(b); return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
  };
  const bestText=bg=>contrast("#112824",bg)>contrast("#ffffff",bg)?"#112824":"#ffffff";
  function apply(changes,regen=false) {
    Object.assign(state,changes);
    sel=null; syncBarToSelection(); syncThemeUI(""); syncChips();
    $("caption").value=state.caption;
    $("fontSelLabel").textContent=state.capFont;
    $("texSelLabel").textContent=TEXTURE_NAMES[state.texture];
    document.querySelectorAll("#texList .fmt-row").forEach(x=>x.classList.toggle("active",x.dataset.tex===state.texture));
    fontList.querySelectorAll(".fmt-row").forEach(x=>x.classList.toggle("active",x.dataset.font===state.capFont));
    if (Object.hasOwn(changes,"logo")) { custom.logo=true; paintLogo(); }
    if (Object.hasOwn(changes,"capFont")) { custom.capFont=true; ensureFont(state.capFont).then(requestPreview); }
    if (Object.hasOwn(changes,"caption")) custom.caption=true;
    update(regen); dialog.close();
  }
  function artPreview(design=state,max=700,images=qrImgs) {
    const {w,h}=designDims(design.format), k=max/Math.max(w,h);
    const c=canvasFor(w*k,h*k);
    drawScene(c.getContext("2d"),c.width,c.height,images,true,textureTileCanvas(design.texture,design.bg),false,null,design);
    c.className="studio-art"; return c;
  }
  function split(controls) {
    const stage=el("div","studio-stage"), layout=el("div","studio-split");
    layout.append(stage,controls); body.append(layout); return stage;
  }
  function finishes() {
    const controls=el("div","studio-fields"),stage=split(controls);
    const frame=select({none:"No frame",double:"Double border",arch:"Arch",ticket:"Ticket",badge:"Caption badge",ribbon:"Caption ribbon"},state.frame);
    const caption=input("text",state.caption); caption.maxLength=80;
    const outline=input("color",state.outline);
    const kind=select({gradient:"Soft shade",solid:"Solid",blend:"Diagonal blend",linear:"Angled gradient",radial:"Radial gradient"},state.sceneBg);
    const angle=input("range",state.gradientAngle); angle.max=360;
    const degree=el("output"), angleField=field("Angle",row(angle,degree));
    const stops=row(),stopsField=field("Colors",stops);
    const art=input("checkbox"); art.checked=state.texture!=="none";
    const swatches=[state.bg,...state.gradientStops,state.gradientEnd];
    const add=button("Add color",()=>{swatches.splice(-1,0,"#ffc970");colors();paint();});
    const remove=button("Remove",()=>{swatches.splice(-2,1);colors();paint();});
    const edit=row(add,remove);
    function colors() {
      stops.replaceChildren();
      swatches.forEach((v,i)=>{
        const mid=i>0 && i<swatches.length-1;
        if((mid && !["linear","radial"].includes(kind.value)) || (i && ["solid","gradient"].includes(kind.value))) return;
        const c=input("color",v); c.setAttribute("aria-label","Color "+(i+1));
        c.oninput=()=>{swatches[i]=c.value;};
        stops.append(c);
      });
      add.disabled=swatches.length>=5; remove.disabled=swatches.length<=2;
      edit.hidden=!["linear","radial"].includes(kind.value);
      angleField.hidden=kind.value!=="linear";
    }
    const changes=()=>({
      frame:frame.value, outline:outline.value, sceneBg:kind.value, gradientAngle:+angle.value,
      bg:swatches[0], gradientStops:swatches.slice(1,-1), gradientEnd:swatches.at(-1),
      texture:art.checked?state.texture:"none", ...(caption.value!==state.caption?{caption:caption.value}:{})
    });
    function paint() {
      degree.textContent=angle.value+"°"; stage.replaceChildren(artPreview({...state,...changes()}));
    }
    controls.append(row(field("Frame",frame),field("Border",outline)),field("Scan prompt",caption),
      field("Background",kind),stopsField,edit,angleField);
    if (state.texture!=="none") controls.append(field("Keep illustration or pattern",art));
    controls.append(button("Apply design",()=>apply(changes()),"studio-primary"));
    kind.oninput=colors; controls.oninput=paint;
    colors(); paint();
  }
  function layers() {
    const d={...state, layers:structuredClone(state.layers), qrPos:structuredClone(state.qrPos),
      texts:state.texts.map(t=>({...t})),stickers:state.stickers.map(st=>({...st,img:st.img}))};
    d.layers.order=studioArt.ordered(d);
    const controls=el("div","studio-fields"),stage=split(controls);
    const list=el("div","layer-list");
    let target=d.layers.order.filter(k=>k!=="caption" || d.caption).at(-1);
    const align=row();
    function render() {
      stage.replaceChildren(artPreview(d));
      list.replaceChildren(); align.replaceChildren();
      const order=d.layers.order;
      const visible=order.filter(k=>k!=="caption" || d.caption).reverse();
      for(const id of visible) {
        const {kind,i}=studioArt.parse(id);
        const label=({qr:"QR "+(i+1),caption:"Caption",text:d.texts[i]?.t,sticker:d.stickers[i]?.k})[kind];
        const locked=d.layers.locked.includes(id), hidden=d.layers.hidden.includes(id);
        function toggle(key) {
          const a=d.layers[key]; if(a.includes(id)) a.splice(a.indexOf(id),1); else a.push(id);
        }
        const line=row();
        const add=(name,fn,icon,disabled=false)=>{
          const b=button(icon?"":label,()=>{target=id;fn(); render();},icon?"layer-btn":"layer-name",icon);
          b.disabled=disabled; b.title=name; b.setAttribute("aria-label",name+" · "+label);
          line.append(b); return b;
        };
        const index=visible.indexOf(id);
        const swap=j=>{ const a=order.indexOf(id), b=order.indexOf(visible[j]); [order[a],order[b]]=[order[b],order[a]]; };
        add("Select",()=>{}).setAttribute("aria-pressed",String(target===id));
        add("Move forward",()=>swap(index-1),"arrow-up",locked||!index);
        add("Move back",()=>swap(index+1),"arrow-down",locked||index===visible.length-1);
        add(locked?"Unlock":"Lock",()=>toggle("locked"),locked?"lock":"lock-open");
        add(kind==="qr"?"QR stays visible":hidden?"Show":"Hide",()=>toggle("hidden"),hidden?"eye-off":"eye",kind==="qr"||locked);
        list.append(line);
      }
      const {kind,i}=studioArt.parse(target);
      if(kind!=="caption" && !d.layers.locked.includes(target) && !d.layers.hidden.includes(target)) {
        for(const [label,x,y] of [["Center horizontally",.5,null],["Center vertically",null,.5],["Center both",.5,.5]]) {
          const b=button(label,()=>{
            let p;
            if(kind==="qr") {
              const {w,h}=designDims(), layout=sceneLayout(w,h,null,d);
              const card=layout.cards[i];
              p=d.qrPos[i] ||= {x:(card.x+layout.cardSize/2)/w,y:(card.y+layout.cardSize/2)/h};
            } else p=d[kind+"s"][i];
            if(x) p.x=x;
            if(y) p.y=y;
            render();
          });
          align.append(b);
        }
      }
      icons();
    }
    controls.append(note("The top row prints in front. Lock a layer to keep it in place on the canvas. QR codes stay visible."),list,align,
      button("Apply layers",()=>{
        state.layers=d.layers; state.qrPos=d.qrPos; state.texts=d.texts;
        d.stickers.forEach((st,i)=>{state.stickers[i].x=st.x; state.stickers[i].y=st.y;});
        sel=null; syncBarToSelection(); update(false); dialog.close();
      },"studio-primary"));
    render();
  }
  let assetDB;
  async function asset(key,value) {
    const db=await (assetDB ||= new Promise((resolve,reject)=>{
      const req=indexedDB.open("qrd-studio-assets",1);
      req.onupgradeneeded=()=>req.result.createObjectStore("assets");
      req.onsuccess=()=>resolve(req.result);
      req.onerror=()=>reject(req.error);
    }));
    return new Promise((resolve,reject)=>{
      const tx=db.transaction("assets",value?"readwrite":"readonly"), table=tx.objectStore("assets");
      const req=value ? table.put(value,key) : table.get(key);
      tx.oncomplete=()=>resolve(req.result);
      tx.onabort=()=>reject(new Error("Browser storage is full or unavailable."));
    });
  }
  const blankRecent=()=>({colors:[],fonts:[],logos:[]});
  let recent=blankRecent(),last={},recentTimer;
  const loaded=asset("recent").then(r=>{ if(r) recent=r; }).catch(()=>{});
  window.trackRecentDesign=font=>{
    if(document.body.classList.contains("embed")) return;
    clearTimeout(recentTimer);
    recentTimer=setTimeout(async()=>{
      await loaded;
      let changed=false;
      for(const [key,value] of Object.entries({bg:state.bg,base:state.base,fg:state.fg,outline:state.outline,
          capColor:state.capColor,gradientEnd:state.gradientEnd,font:font||state.capFont,logo:state.logo,...state.gradientStops})) {
        if(last[key]===value) continue;
        last[key]=value;
        if(!value) continue;
        const type=key==="logo"?"logos":key==="font"?"fonts":"colors";
        recent[type]=[value,...recent[type].filter(v=>v!==value)].slice(0,type==="logos"?5:14);
        changed=true;
      }
      if(changed) await asset("recent",recent).catch(()=>{});
    },350);
  };
  async function imageFile(file) {
    if(!file || !/^image\/(gif|jpeg|png|webp|avif)$/i.test(file.type) || file.size>20*1024*1024)
      throw Error("Choose a PNG, JPG, WebP, AVIF or GIF up to 20 MB.");
    const url=URL.createObjectURL(file),img=new Image();
    try { img.src=url; await img.decode(); return img; }
    finally { URL.revokeObjectURL(url); }
  }
  const hexColor=rgb=>"#"+rgb.map(v=>Math.round(v).toString(16).padStart(2,"0")).join("");
  function palette(img) {
    const c=canvasFor(100,100), ctx=c.getContext("2d"); ctx.drawImage(img,0,0,100,100);
    const {data}=ctx.getImageData(0,0,100,100), bins=new Map();
    for(let i=0;i<data.length;i+=4) {
      if(data[i+3]<128) continue;
      const rgb=[data[i],data[i+1],data[i+2]];
      const id=rgb.map(x=>x>>5).join("");
      const b=bins.get(id)||{sum:[0,0,0],n:0};
      b.n++;rgb.forEach((v,j)=>b.sum[j]+=v); bins.set(id,b);
    }
    const colors=[];
    for(const {sum,n} of [...bins.values()].sort((a,b)=>b.n-a.n)) {
      const rgb=sum.map(v=>v/n);
      if(colors.every(old=>Math.hypot(...rgb.map((v,i)=>v-old[i]))>60)) colors.push(rgb);
      if(colors.length===6) break;
    }
    if(!colors.length) throw Error("This image has no visible colors.");
    const primary=colors.find(rgb=>Math.max(...rgb)-Math.min(...rgb)>32)||colors[0];
    let ink=[...primary];
    while(contrast(hexColor(ink),"#ffffff")<7) ink=ink.map(v=>v*.85);
    return {ink:hexColor(ink),bg:hexColor(primary),colors:colors.map(hexColor)};
  }
  async function kits() {
    const current=generation;
    await loaded;
    const saved=await asset("kits").catch(()=>[]) || [];
    if(current!==generation) return;
    let logo=state.logo;
    const upload=input("file"); upload.accept="image/png,image/jpeg,image/webp,image/avif,image/gif";
    const name=input("text",""); name.placeholder="Kit name"; name.maxLength=48;
    const ink=input("color",state.fg), bg=input("color",state.bg), base=input("color",state.base);
    const font=select(Object.fromEntries(Object.keys(FONT_DEFS).map(f=>[f,f])),state.capFont);
    const swatches=row(),savedList=el("div","studio-fields"), recentList=el("div","studio-fields");
    const logoThumb=el("img","kit-thumb"); logoThumb.alt="Selected logo";
    const fields=el("div","studio-fields"), dest=select({bg:"Background",ink:"QR ink",base:"Paper"});
    const suggestion=note("");
    const changes=()=>({logo,base:base.value,fg:ink.value,bg:bg.value,outline:ink.value,
      capColor:bestText(bg.value),capFont:font.value,sceneBg:"solid",texture:"none"});
    const demo=el("div","kit-demo");
    function paint() {
      logoThumb.hidden=!logo;
      if(logo) logoThumb.src=logo;
      demo.style.background=bg.value; demo.style.color=bestText(bg.value); demo.style.fontFamily=font.value;
      demo.replaceChildren(logoThumb,el("strong","",name.value.trim()||"Your brand"));
      const ratio=contrast(ink.value,base.value);
      suggestion.textContent="QR contrast "+ratio.toFixed(1)+"∶1"+(ratio<4.5?" · Try darker ink or lighter paper.":"");
    }
    function chips(list,colors) {
      list.replaceChildren();
      for(const c of colors) {
        const b=button("",()=>{({ink,bg,base})[dest.value].value=c;paint();},"kit-color");
        b.style.background=c; b.title=c; b.setAttribute("aria-label","Use "+c);
        list.append(b);
      }
    }
    function drawSaved() {
      savedList.replaceChildren();
      for(const kit of saved) {
        const b=button(kit.name,()=>{
          name.value=kit.name; ink.value=kit.fg; base.value=kit.base; bg.value=kit.bg;
          logo=kit.logo; font.value=kit.capFont; paint();body.scrollTop=0;
        });
        const chip=el("span","kit-color"); chip.style.background=kit.bg; b.prepend(chip);
        const remove=button("Remove",async()=>{
          const next=saved.filter(k=>k!==kit); await asset("kits",next);
          saved.splice(0,saved.length,...next);drawSaved();message("Kit removed from this device.");
        });
        savedList.append(row(b,remove));
      }
    }
    function drawRecent() {
      recentList.replaceChildren();
      const colorRow=row(); chips(colorRow,recent.colors);
      const fonts=row(...recent.fonts.map(f=>{const b=button(f,()=>{font.value=f;paint();});b.style.fontFamily=f;return b;}));
      const logos=row(...recent.logos.map((v,i)=>{
        const b=button("",()=>{logo=v;paint();}); const img=el("img","kit-thumb");img.src=v;img.alt="Recent logo "+(i+1);b.append(img);return b;
      }));
      if(!recent.colors.length && !recent.fonts.length && !recent.logos.length) return;
      recentList.append(el("h3","","Recently used"),colorRow,fonts,logos,button("Clear recent items",async()=>{
        recent=blankRecent(); clearTimeout(recentTimer); await asset("recent",recent); drawRecent();
      }));
    }
    let token=0;
    upload.onchange=()=>run(async()=>{
      const rev=++token; if(!upload.files[0])return;
      const img=await imageFile(upload.files[0]); const p=palette(img);
      const k=Math.min(1,768/Math.max(img.width,img.height)), c=canvasFor(img.width*k,img.height*k);
      c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      const encoded=await roundLogo(c.toDataURL());
      if(rev!==token||current!==generation)return;
      logo=encoded;
      base.value="#ffffff"; ink.value=p.ink; bg.value=p.bg; chips(swatches,p.colors);
      if(!name.value) name.value=upload.files[0].name.replace(/\.[^.]+$/,"").slice(0,48);
      paint();message("Palette extracted locally. Select a color to fine-tune it.");
    });
    const save=button("Save kit",async()=>{
      const title=name.value.trim();
      if(!title) {name.focus(); throw Error("Give your kit a name.");}
      const next=[{name:title,...changes()},...saved.filter(k=>k.name!==title)];
      await asset("kits",next); saved.splice(0,saved.length,...next);
      drawSaved(); message("Brand kit saved on this device.");
    });
    fields.append(demo,field("Extract colors from a logo",upload),row(field("Name",name),field("Font",font)),
      row(field("QR ink",ink),field("Paper",base),field("Background",bg)),suggestion,
      row(field("Apply swatches to",dest),button("Clear logo",()=>{logo=undefined;upload.value="";paint();})),swatches,
      row(save,button("Use this kit",()=>apply(changes(),true),"studio-primary")),savedList,recentList);
    fields.oninput=paint; body.append(fields); drawSaved(); drawRecent(); paint();
  }
  function ideas() {
    const prompt=el("textarea");prompt.rows=3;prompt.maxLength=480;
    prompt.placeholder='Try “A midnight blue batik wedding card with gold details”';
    const results=el("div","idea-results");
    const id=generation;
    function suggestion(name,values) {
      const design={...state,...values};
      const b=button("",()=>apply(values,true),"idea-choice");
      const preview=artPreview(design,360,[sampleSymbol({fg:design.fg,base:design.base})]);
      b.append(preview,el("strong","",name),el("small","","Apply design"));
      results.append(b);
    }
    function local() {
      results.replaceChildren();message();
      const q=prompt.value.toLowerCase().trim();
      const terms=q.split(/[^a-z0-9]+/).filter(t=>t.length>2);
      const colors=q.match(/#[\da-f]{6}\b/g)||[];
      const prefs={"gold":"#d6a443","blue":"#396ea2","midnight":"#122244","green":"#165839","pink":"#ffd8e6","red":"#b2223f","lavender":"#d3bdea","purple":"#694ba6","black":"#171b23","white":"#ffffff","cream":"#fff5d7","orange":"#ff9b43"};
      const shade=colors[0]||prefs[terms.find(t=>Object.hasOwn(prefs,t))];
      const category=/food|kopi|coffee|menu|caf[eé]|restaurant/.test(q)?"food":/malays|batik|songket|tropic/.test(q)?"malaysia":
        /wedding|love|romantic/.test(q)?"wedding":/event|ticket|party/.test(q)?"event":/business|office|corporate/.test(q)?"business":"personal";
      const ranked=LOOKS.map(t=>{
        const label=(t.name+" "+(t.label||"")).toLowerCase();
        return {t,score:(category===t.category?4:0)+terms.filter(k=>label.includes(k)).length*6};
      }).sort((a,b)=>b.score-a.score);
      ranked.slice(0,3).forEach(({t},i)=>{
        const bg=shade||t.bg;
        suggestion(t.label||t.name,{fg:t.fg,base:t.base,bg,outline:colors[1]||(/gold/.test(q)?"#d6a443":t.out),
          capColor:shade?bestText(bg):t.capc||t.fg,texture:/minimal|plain/.test(q)?"none":t.tex,
          sceneBg:colors[1]||/gradient/.test(q)?"linear":"solid",gradientStops:[],gradientEnd:colors[1]||t.bg,
          frame:/ribbon/.test(q)?"ribbon":/gold|frame/.test(q)?"double":["none","badge","arch"][i],
          caption:custom.caption?state.caption:t.cap||"SCAN ME"});
      });
    }
    const generate=button("Generate with AI",async()=>{
      if(!window.connectedReady?.()) return openStudio("settings");
      if(!prompt.value.trim()) throw Error("Describe the design you want first.");
      generate.disabled=true;message("Asking your configured AI provider…");
      try {
        const v=await window.connectedDesign(prompt.value.trim());
        if(id!==generation)return;
        if(![v.ink,v.paper,v.background].every(isHex) || typeof v.caption!=="string") throw Error("The design response was invalid.");
        message();results.replaceChildren();
        suggestion(String(v.name||"AI suggestion").slice(0,80),{fg:v.ink,base:v.paper,bg:v.background,outline:v.ink,
          capColor:bestText(v.background),caption:v.caption.slice(0,80),texture:"none",sceneBg:"solid"});
      } finally { generate.disabled=false; }
    });
    if(!window.connectedReady?.())generate.textContent="Set up AI";
    body.append(field("Describe your design",prompt),row(button("Local suggestions",local,"studio-primary"),generate),
      note("Local suggestions match templates, color names and hex codes. AI sends only your description to the configured provider. Previews use sample codes."),results);
    local();
  }
  function requireCode() {
    if(!contentReady || qrPending || !qrImgs[0]) throw Error("Finish the QR content and wait for the code to render first.");
  }
  let pinned;
  async function compare() {
    requireCode();
    const id=generation;
    message("Decoding the artwork at three sizes…"); await loadJsQR();
    if(id!==generation)return;
    const c=artPreview(state,1600), layout=sceneLayout(c.width,c.height);
    const sizes=[480,240,128];
    const tests=sizes.map(size=>layout.cards.filter(({x,y},i)=>{
      if(layout.cards.some((p,j)=>j!==i && Math.abs(p.x-x)<layout.cardSize && Math.abs(p.y-y)<layout.cardSize)) return false;
      const ctx=canvasFor(size,size).getContext("2d");
      ctx.drawImage(c,x,y,layout.cardSize,layout.cardSize,0,0,size,size);
      return jsQR(ctx.getImageData(0,0,size,size).data,size,size)?.data===codes()[i];
    }).length);
    const total=codes().length;
    const ratio=contrast(state.fg,state.base);
    const score=Math.round((tests[0]*40+tests[1]*30+tests[2]*15)/total+Math.min(ratio/7,1)*15);
    const current={c,tests,total,ratio,score};
    function panel(result,title) {
      const n=el("section","score-panel");
      n.append(el("h3","",title),result.c,el("strong","",result.score+" / 100"),
        note("Contrast "+result.ratio.toFixed(1)+"∶1"));
      result.tests.forEach((pass,i)=>{
        const label=el("div","",sizes[i]+" px");
        label.append(el("b",pass===result.total?"pass":"miss",pass+" of "+result.total+" read"));
        n.append(label);
      });
      return n;
    }
    message();
    const grid=el("div","scores");
    if(pinned) grid.append(panel(pinned,"Pinned"));
    grid.append(panel(current,"Current"));
    const actions=row(button("Pin current",()=>{
      pinned=current; dialog.close();projectNotice("Pinned for comparison. Edit the design, then return to Compare & repair.");
    }),button("Auto repair",()=>{
      if(!pinned) pinned=current;
      dialog.close();$("scanFix").click();projectNotice("QR style and placement repaired. Run Compare again to check the result.");
    },"studio-primary"));
    if(pinned) actions.append(button("Unpin",()=>{pinned=null; openStudio("compare");}));
    body.append(grid,actions,note("Decoding the rendered cards earns up to 85 points. Contrast adds up to 15. Test the final print on a phone. Pinned artwork stays in this tab."),note("Auto repair uses square modules, dark ink on white, a smaller logo and more margin. It recenters all codes and brings them to the front."));
  }
  function product(ctx,key) {
    const background=(a,b)=>{
      const g=ctx.createLinearGradient(0,0,1200,900);g.addColorStop(0,a);g.addColorStop(1,b);
      ctx.fillStyle=g;ctx.fillRect(0,0,1200,900);
    };
    function rectangle(x,y,w,h,c,r=0) {
      ctx.fillStyle=c;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill();
    }
    function path(d,color) {ctx.fillStyle=color;ctx.fill(new Path2D(d));}
    function label(t,x,y,size,color) {
      ctx.fillStyle=color;ctx.font="800 "+size+"px Urbanist,sans-serif";ctx.fillText(t,x,y);
    }
    if(key==="box") {
      background("#fbefda","#d8aa8a");
      ctx.save(); ctx.shadowColor="#4c250780";ctx.shadowBlur=58;ctx.shadowOffsetY=33;
      rectangle(347,196,572,550,"#d8a76d",7);ctx.restore();
      path("M345 196 L450 91 H1020L917 196Z","#ffe4b7");
      path("M917 196 L1020 91 V649L917 746Z","#a66c40");
      rectangle(345,196,572,550,"#eabe86",3);
      path("M565 196L669 91H803L699 196V285L688 281L675 287L664 280L643 286L626 279L616 285L589 280L565 285Z","#b88a556e");
      for(let i=0;i<6500;i++)rectangle(346+(i*37.7)%568,196+(i*51.3)%546,1+(i%3),1,"#78422128");
      label("↑ ↑",376,705,46,"#754423");
      return [.525,.555,.39];
    }
    if(key==="window") {
      background("#9ccabf","#254a46");
      path("M0 425 L310 274V151L507 203V363L856 181L960 376L1200 254V900H0Z","#41655e");
      for(let i=0;i<10;i++)rectangle(i*140,405,75,193,"#aec9aa88");
      rectangle(0,690,1200,210,"#d5b38a");rectangle(0,648,1200,50,"#182f2d");
      rectangle(110,0,40,900,"#213d37");rectangle(1040,0,40,900,"#213d37");
      for(let i=0;i<10;i++)rectangle(-20+i*128,-30,128,200,i%2?"#ba4934":"#fff2cd",55);
      path("M450 165H650L170 836H0Z M830 165H900L350 900H280Z","#ffffff24");
      for(const x of [265,930]) {
        rectangle(x,162,5,135,"#2d3932");
        rectangle(x-45,295,95,86,"#fff1af",45);
        path("M"+(x-85)+" 335 q85 -131 170 0Z","#243c33");
      }
      return [.5,.51,.38];
    }
    background("#dde6d0","#749887");
    ctx.save();ctx.shadowColor="#16322477";ctx.shadowBlur=40;ctx.shadowOffsetY=24;
    ctx.translate(600,450);ctx.rotate(-.18);rectangle(-436,-245,872,490,"#163f35",18);ctx.restore();
    ctx.save();ctx.shadowBlur=26;ctx.shadowOffsetY=12;ctx.shadowColor="#17372948";
    rectangle(150,189,900,522,"#fffdf4",16);ctx.restore();
    rectangle(210,256,68,68,"#1d6047",34);rectangle(251,273,50,50,"#dfac47",25);
    label("Studio",210,443,72,"#183e36"); label("Kuala Lumpur",213,489,30,"#39705d");
    rectangle(214,590,243,8,"#517667",4);rectangle(214,613,169,8,"#9eb1a4",4);
    return [.699,.5,.395];
  }
  function preview() {
    requireCode();
    const id=generation;
    const controls=el("div","studio-fields"), stage=split(controls), output=canvasFor(1200,900);
    output.className="studio-art";stage.append(output);
    const scene=select({card:"Business card",box:"Packaging",window:"Shop window",photo:"My own photo"},"card");
    const mode=select({poster:"Full design",...Object.fromEntries(codes().map((_,i)=>[i,"Transparent QR "+(i+1)]))},"poster");
    const upload=input("file"); upload.accept="image/png,image/jpeg,image/webp,image/avif,image/gif";
    const uploadField=field("Background image",upload);
    const width=input("range",40),x=input("range",50),y=input("range",50);
    width.min=8;
    const art=artPreview(state,1800);
    let photo,surface;
    const save=button("Download preview",()=>downloadCanvas(output,"qr-durian-preview.png"),"studio-primary");
    function draw() {
      const ctx=output.getContext("2d");
      ctx.clearRect(0,0,output.width,output.height);
      if(!surface) return;
      ctx.drawImage(surface,0,0);
      const qr=mode.value==="poster"?art:qrImgs[+mode.value];
      const scale=Math.min(output.width,output.height)*width.value/100/Math.max(qr.width,qr.height);
      const w=qr.width*scale,h=qr.height*scale;
      const left=Math.min(output.width-w,Math.max(0,output.width*x.value/100-w/2));
      const top=Math.min(output.height-h,Math.max(0,output.height*y.value/100-h/2));
      ctx.save();
      if(qr===art) {ctx.shadowColor="#1e1c241a";ctx.shadowOffsetY=4;ctx.shadowBlur=8;}
      ctx.drawImage(qr,left,top,w,h);ctx.restore();
    }
    function reset() {
      const own=scene.value==="photo";
      uploadField.hidden=!own;
      save.disabled=own&&!photo;
      surface=null;
      if(save.disabled){ draw();message("Choose an image to preview your QR.");return;}
      message();
      const k=own?Math.min(1,2400/Math.max(photo.width,photo.height)):1;
      surface=own?canvasFor(photo.width*k,photo.height*k):canvasFor(1200,900);
      const ctx=surface.getContext("2d");
      output.width=surface.width;output.height=surface.height;
      const defaults=own?[.5,.5,.45]:product(ctx,scene.value);
      if(own)ctx.drawImage(photo,0,0,surface.width,surface.height);
      [x,y,width].forEach((n,i)=>n.value=defaults[i]*100);draw();
    }
    scene.onchange=reset;mode.onchange=draw;
    upload.onchange=()=>run(async()=>{
      if(!upload.files[0])return;
      photo=await imageFile(upload.files[0]);if(generation===id)reset();
    });
    for(const n of [x,y,width]) n.oninput=draw;
    controls.append(field("Scene",scene),uploadField,field("Artwork",mode),field("Size",width),
      row(field("Horizontal",x),field("Vertical",y)),save,note("Transparent codes need a light, even background. Test your exported preview before printing."));
    reset();
  }
  function saveBlob(data,name) {
    const a=el("a"); a.href=URL.createObjectURL(data);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  }
  const contact=row(button("Save vCard",()=>{
    const p=checkedPayload();
    if(!p.data)return projectNotice(p.error);
    saveBlob(new Blob([p.data.replace(/\n/g,"\r\n")+"\r\n"],{type:"text/vcard;charset=utf-8"}),"contact.vcf");
  }),button("Download card",async()=>{
    try {
      const p=checkedPayload();
      if(!p.data) return projectNotice(p.error);
      const img=await qrImageAt(960,false,p.data);
      const c=canvasFor(1595,957),ctx=c.getContext("2d");
      ctx.fillStyle=state.bg;ctx.fillRect(0,0,c.width,c.height);
      ctx.fillStyle=bestText(state.bg);
      ctx.font="800 82px Urbanist";ctx.fillText($("tfVcName").value||"Contact",94,249,680);
      ctx.font="700 42px Urbanist";ctx.fillText([$("tfVcRole").value,$("tfVcOrg").value].filter(Boolean).join(" · "),96,330,680);
      ctx.font="500 36px Urbanist";
      ["Tel","Email","Url"].map(k=>$("tfVc"+k).value).filter(Boolean).forEach((t,i)=>ctx.fillText(t,96,582+i*74,680));
      ctx.fillStyle=state.base;ctx.fillRect(812,122,711,711);ctx.drawImage(img,857,167,621,621);
      await downloadCanvas(c,"contact-card.png");
    } catch { projectNotice("Unable to create a card. Check your contact details."); }
  }));
  contact.classList.add("contact-exports"); $("tfVcard").append(contact);
  const pdfScripts=new Map();
  function script(name) {
    if (!pdfScripts.has(name)) pdfScripts.set(name,new Promise((resolve,reject)=>{
      const s=el("script");s.src="vendor/"+name+".js";
      s.onload=resolve;
      s.onerror=()=>{pdfScripts.delete(name);reject(Error("The bundled PDF reader is unavailable."));};
      document.head.append(s);
    }));
    return pdfScripts.get(name);
  }
  // Mask each match before searching again. Overlapping tiles help with dense layouts.
  async function decodePage(c,active,found) {
    const ctx=c.getContext("2d",{willReadFrequently:true}), w=c.width,h=c.height;
    const boxes=[[0,0,w,h]];
    for(const x of [0,.4])for(const y of [0,.4])boxes.push([x*w,y*h,w*.6,h*.6].map(Math.floor));
    let count=0;
    for(const [x,y,width,height] of boxes) {
      while(active() && count<100) {
        await new Promise(r=>setTimeout(r,1));
        if(!active())return;
        const code=jsQR(ctx.getImageData(x,y,width,height).data,width,height);
        if(!code?.data)break;
        const points=["topLeftCorner","topRightCorner","bottomRightCorner","bottomLeftCorner"].map(k=>code.location[k]);
        ctx.save();ctx.beginPath();points.forEach(p=>ctx.lineTo(x+p.x,y+p.y));ctx.closePath();
        ctx.lineWidth=4;ctx.strokeStyle=ctx.fillStyle="#fff";ctx.fill();ctx.stroke();ctx.restore();
        found(code.data);count++;
      }
    }
    return count;
  }
  function pdf() {
    const file=input("file");file.accept="application/pdf,.pdf";
    const id=generation;
    const list=el("div","studio-fields"),progress=el("progress");
    let cancelled=false,loading,render;
    const active=()=>!cancelled && id===generation;
    function stop() {cancelled=true; render?.cancel(); loading?.destroy()?.catch(()=>{}); }
    cleanup=stop;
    const cancel=button("Stop",()=>{stop();message("Stopped. Codes found so far are listed below.");});
    progress.hidden=cancel.hidden=true;
    const records=[];
    const save=button("Download results",()=>saveBlob(new Blob([JSON.stringify(records,null,2)],{type:"application/json"}),"qr-results.json"));
    save.hidden=true;
    file.onchange=()=>run(async()=>{
      const f=file.files[0]; if(!f)return;
      if(f.size>100*1024*1024) throw Error("Choose a PDF up to 100 MB.");
      file.disabled=true;cancelled=false;
      records.length=0;list.replaceChildren();save.hidden=true;progress.hidden=cancel.hidden=false;
      progress.removeAttribute("value");
      message("Opening the document on this device…");
      try {
        await Promise.all([loadJsQR(),script("pdf.worker"),script("pdf")]);
        if(!active())return;
        const data=new Uint8Array(await f.arrayBuffer());
        if(!active())return;
        loading=pdfjsLib.getDocument({data,isEvalSupported:false,useWorkerFetch:false,useSystemFonts:true,
          isOffscreenCanvasSupported:false,isImageDecoderSupported:false,maxImageSize:36000000});
        const doc=await loading.promise;
        progress.max=doc.numPages; progress.value=0;
        const skipped=[];
        for(let page=1;active() && page<=doc.numPages;page++) {
          message("Reading page "+page+" of "+doc.numPages+" · "+records.length+" found");
          let p;
          try {
            p=await doc.getPage(page);
            if(!active())break;
            const {width,height}=p.getViewport({scale:1});
            const viewport=p.getViewport({scale:Math.min(4,1800/Math.max(width,height))});
            const c=canvasFor(viewport.width,viewport.height);
            render=p.render({canvasContext:c.getContext("2d",{willReadFrequently:true}),viewport});
            await render.promise;
            const hits=await decodePage(c,active,data=>{
              records.push({page,data});
              const item=el("div","pdf-result");
              const use=button("Use code",()=>{dialog.close();openSheet("content");acceptScan(data);});
              use.disabled=data.length>2000;
              item.append(el("strong","","Page "+page),el("p","",data),row(button("Copy",async()=>{
                await navigator.clipboard.writeText(data); message("Copied to clipboard.");
              }),use));
              list.append(item);save.hidden=false;
            });
            if(hits===100) skipped.push(page);
            c.width=c.height=1;
          } catch(err) { if(active()) {skipped.push(page);console.warn("Could not finish PDF page",page,err.name);} }
          finally {render=null;p?.cleanup();}
          progress.value=page;
        }
        if(active())message(records.length+" codes found across "+doc.numPages+" pages."+(skipped.length?" Incomplete pages "+skipped.join(", ")+".":""));
      } catch(err) {
        if(active()) message(err.name==="PasswordException"?"Choose an unlocked PDF.":"Could not read the PDF. "+(err.message||"Check the file and try again."));
      } finally {
        if(!cancelled) await loading?.destroy()?.catch(()=>{});
        loading=null;file.disabled=false;file.value="";progress.hidden=cancel.hidden=true;
      }
    });
    body.append(note("Read all pages locally. Tiny, damaged or tightly packed codes may be missed. Review each destination before using it."),
      field("Choose a PDF",file),row(progress,cancel,save),list);
  }
  let installPrompt,registration;
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();installPrompt=e;});
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol) && !document.body.classList.contains("embed")) {
    registration=navigator.serviceWorker.register("./sw.js").then(()=>navigator.serviceWorker.ready).catch(()=>null);
  }
  async function offline() {
    const id=generation;
    const installed=matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    const install=button("Install QR Durian",async()=>{
      await installPrompt.prompt();const choice=await installPrompt.userChoice; installPrompt=null;install.hidden=true;
      message(choice.outcome==="accepted"?"Installation accepted.":"Installation dismissed.");
    },"studio-primary");
    install.hidden=!installPrompt||installed;
    body.append(note(installed?"Running as an installed app.":"In Chrome, choose Install app from the browser menu. In Safari on iPhone, use Share, then Add to Home Screen."),
      note("Designs, templates, PDF reading and exports work offline after setup. Connected tools need internet. Back up your library before clearing site data."),install);
    if(!registration) {message("Open QR Durian over HTTPS or localhost to install it. The downloaded folder can also run offline.");return;}
    message("Preparing the offline files…");
    const worker=await Promise.race([registration,new Promise(r=>setTimeout(()=>r(null),10000))]);
    if(id===generation)message(worker?.active?"Ready for offline use on this device.":"The offline files aren’t ready yet. Check the connection and reload.");
  }
})();
