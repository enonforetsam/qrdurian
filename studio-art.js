// Shared geometry for the canvas, thumbnails, print sheets and SVG.
const studioArt = (() => {
  const defaults = () => ({order:[], hidden:[], locked:[]});
  const valid = value => value && Object.keys(value).length === 3 &&
    ["order","hidden","locked"].every(key => {
      const ids = value[key];
      return Array.isArray(ids) && ids.length <= 22 && new Set(ids).size === ids.length &&
        ids.every(id => typeof id === "string" && /^(qr[0-2]|caption|text[0-7]|sticker\d)$/.test(id) &&
          (key !== "hidden" || !id.startsWith("qr")));
    });
  function ordered(d,batch) {
    const ids = [...(batch ? ["qr0"] : [d.data,...d.extra].map((_,i) => "qr"+i)), "caption",
      ...d.texts.map((_,i) => "text"+i), ...d.stickers.map((_,i) => "sticker"+i)];
    return [...new Set([...d.layers.order.filter(id => ids.includes(id)),...ids])];
  }
  function parse(id) {
    const parts = id.match(/^([a-z]+)(\d*)$/);
    return {kind:parts[1], i:Number(parts[2])};
  }
  function paintLayers(d,batch,painters) {
    for (const id of ordered(d,batch)) {
      if (d.layers.hidden.includes(id)) continue;
      const {kind,i} = parse(id);
      painters[kind](i);
    }
  }
  function remove(d,kind,index) {
    const id = kind === "caption" ? kind : kind+index;
    for (const key of Object.keys(d.layers)) {
      d.layers[key] = d.layers[key].filter(k => k !== id).map(k => {
        const item = parse(k);
        return item.kind === kind && item.i > index ? kind+(item.i-1) : k;
      });
    }
  }
  function gradient(d,w,h,ctx) {
    const a = d.gradientAngle * Math.PI/180, x = Math.cos(a), y = Math.sin(a);
    const r = (Math.abs(w*x)+Math.abs(h*y))/2;
    const radial = d.sceneBg === "radial";
    const points = [(w/2)-x*r,(h/2)-y*r,(w/2)+x*r,(h/2)+y*r];
    const radius = Math.hypot(w,h)/2;
    const colors = [d.bg,...d.gradientStops,d.gradientEnd];
    if (ctx) {
      const g = radial ? ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,radius) : ctx.createLinearGradient(...points);
      colors.forEach((c,i) => g.addColorStop(i/(colors.length-1),c));
      ctx.fillStyle = g;
      ctx.fillRect(0,0,w,h);
      return;
    }
    const tag = radial ? "radialGradient" : "linearGradient";
    const attrs = radial ? 'cx="'+w/2+'" cy="'+h/2+'" r="'+radius+'"' :
      ["x1","y1","x2","y2"].map((k,i) => k+'="'+points[i]+'"').join(" ");
    return '<'+tag+' id="bgGrad" gradientUnits="userSpaceOnUse" '+attrs+'>'+
      colors.map((c,i) => '<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join("")+'</'+tag+'>';
  }
  // Frame the whole print. Draw before all cards so even an oversized QR stays clear.
  function border(d,w,h,ctx) {
    if (!["double","ticket","arch"].includes(d.frame)) return "";
    const u = Math.min(w,h)/500, a = w/u, b = h/u;
    let svg = "";
    function stroke(path,weight) {
      if (ctx) {
        ctx.save(); ctx.scale(u,u); ctx.lineWidth=weight; ctx.strokeStyle=d.outline;
        ctx.stroke(new Path2D(path)); ctx.restore();
      } else svg += '<path transform="scale('+u+')" d="'+path+'" fill="none" stroke="'+d.outline+'" stroke-width="'+weight+'"/>';
    }
    for (const p of [13,21]) {
      const r = d.frame==="ticket" ? 26 : 12, x = a-p, y = b-p;
      const corner = d.frame==="ticket" ? 0 : 1;
      const arc = "A"+r+" "+r+" 0 0 "+corner+" ";
      const top = d.frame==="arch" ?
        "M"+p+" 180 Q"+p+" "+p+" "+a/2+" "+p+" T"+x+" 180" :
        "M"+p+" "+(p+r)+arc+(p+r)+" "+p+"H"+(x-r)+arc+x+" "+(p+r);
      stroke(top+"V"+(y-r)+arc+(x-r)+" "+y+"H"+(p+r)+arc+p+" "+(y-r)+"Z",p===13?4:1.5);
    }
    return svg;
  }
  function label(d,w,y,fs,tw,ctx) {
    if (!["badge","ribbon"].includes(d.frame)) return "";
    const a=Math.min(w*.47,tw/2+fs*.78), b=.74*fs, r=d.frame==="badge"?b:fs*.14;
    const path = "M"+(-a+r)+" "+(-b)+"H"+(a-r)+"Q"+a+" "+(-b)+" "+a+" "+(-b+r)+
      "V"+(b-r)+"Q"+a+" "+b+" "+(a-r)+" "+b+"H"+(-a+r)+"Q"+(-a)+" "+b+" "+(-a)+" "+(b-r)+
      "V"+(-b+r)+"Q"+(-a)+" "+(-b)+" "+(-a+r)+" "+(-b)+"Z";
    const t=Math.min(fs*.8,w*.495-a);
    const tails = d.frame === "ribbon" ? [-1,1].map(s =>
      "M"+s*(a-fs*.35)+" "+(-b*.45)+"H"+s*(a+t)+"L"+s*(a+t*.57)+" "+b*.38+"L"+s*(a+t)+" "+b*1.18+"H"+s*(a-fs*.35)+"Z").join("") : "";
    if(ctx) {
      ctx.save(); ctx.translate(w/2,y-fs*.35);
      ctx.fillStyle=d.outline; if(tails) ctx.fill(new Path2D(tails));
      ctx.fillStyle=d.base; ctx.fill(new Path2D(path)); ctx.restore();
    } else return '<g transform="translate('+w/2+' '+(y-fs*.35)+')">'+
      (tails ? '<path fill="'+d.outline+'" d="'+tails+'"/>' : "")+'<path fill="'+d.base+'" d="'+path+'"/></g>';
  }
  return {defaults,valid,ordered,parse,paintLayers,remove,gradient,border,label};
})();
