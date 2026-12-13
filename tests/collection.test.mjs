import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {runInNewContext} from "node:vm";

const script = readFileSync(new URL("../collection.js",import.meta.url),"utf8");
const {looks,textures,paint} = runInNewContext(script + "\ncollection");

function luminance(hex,delta=0) {
  const [r,g,b] = hex.slice(1).match(/../g).map(pair=>{
    const c = Math.max(0,Math.min(255,parseInt(pair,16)+delta))/255;
    return c <= .04045 ? c/12.92 : ((c+.055)/1.055)**2.4;
  });
  return .2126*r + .7152*g + .0722*b;
}
const contrast = (x,y) => (Math.max(x,y)+.05)/(Math.min(x,y)+.05);

test("illustrated gallery has stable identifiers and accessible caption colours",()=>{
  assert.ok(looks.length >= 84);
  assert.equal(new Set(looks.map(t=>t.name)).size,looks.length);
  assert.equal(Object.keys(textures).length,looks.length);
  for (const category of ["malaysia","food","business","wedding","event","personal"])
    assert.ok(looks.filter(t=>t.category===category).length >= 14,category);
  for (const t of looks) {
    assert.match(t.name,/^[a-z0-9-]+$/);
    assert.equal(t.tex,"art-"+t.name);
    assert.equal(textures[t.tex],t.label);
    assert.ok(contrast(luminance(t.fg),luminance(t.base))>=7,t.name+" QR");
    for(const d of [-14,0,14])
      assert.ok(contrast(luminance(t.capc),luminance(t.bg,d))>=4.5,t.name+" caption");
  }
});

test("artwork is deterministic and produces distinct vector stamps in every orientation",()=>{
  for (const [w,h] of [[500,500],[500,940],[940,500]]) {
    const scenes = new Set();
    for (const {tex} of looks) {
      const stamps=[];
      paint(tex,w,h,(shape,...transform)=>{
        assert.equal(transform.length,4);
        assert.ok(transform.every(Number.isFinite) && transform[3]>0,tex);
        for(const [color,path,stroke,width] of shape) {
          assert.match(color,/^(none|#[a-f\d]{6})$/i,tex);
          assert.match(path,/^M[-\dMmZzLlHhVvCcSsQqTtAa .,]+$/,tex);
          if(stroke) {
            assert.match(stroke,/^#[a-f\d]{6}$/i,tex);
            assert.ok(width>0,tex);
          }
        }
        stamps.push([shape,...transform]);
      });
      assert.ok(stamps.length,tex);
      const repeat=[];
      paint(tex,w,h,(...args)=>repeat.push(args));
      const data=JSON.stringify(stamps);
      assert.equal(JSON.stringify(repeat),data);
      assert.ok(!scenes.has(data),tex);
      scenes.add(data);
    }
  }
});
