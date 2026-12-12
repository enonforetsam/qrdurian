/* Original print illustrations for QR Durian. One vector description is used by
   canvas previews, raster downloads, thumbnails and standalone SVGs. Coordinates
   are in units of 1/500 of the shorter edge so the art never stretches. */
const printArt = (() => {
  const ink = "#103d30", cream = "#fff9dd", gold = "#ffb323";
  const colors = {
    fern: ["#0a5c44", "#11734a", "#76b857"],
    lime: ["#74b941", "#9ed638", "#326d38"],
    teal: ["#0a8870", "#16a981", "#abed86"],
    blue: ["#1f4563", "#266583", "#83b399"],
    sage: ["#3d827d", "#6caba0", "#e1edbd"]
  };
  // A curved central rib and pairs of veins follow the bend in each leaf.
  function leaf([body, light, rib]) {
    return [
      [body, "M-7 1C14-29 66-36 104 0C66 21 22 39-7 1Z"],
      [light, "M-7 1C14-29 66-36 104 0Q56-11-7 1Z"],
      ["none","M-4 1Q42-8 94-1M8-1Q22-12 26-18M26-3Q41-13 45-20M45-4Q58-10 64-16M63-3L78-11M10-1L27 15M30-3L49 13M51-4L68 7",rib,1.65]
    ];
  }
  const leaves = Object.fromEntries(Object.entries(colors).map(([key, value]) => [key,leaf(value)]));
  const petal = [
    ["#ed4651","M0 2Q-21-1-24-19Q-25-33-13-32Q-6-45 4-38Q15-40 16-29Q26-26 19-15Q12-2 0 2Z"],
    ["#ff7265","M0 1Q-19-15-13-32Q-5-45 4-38Q14-40 16-29Q22-27 19-21Q9-17 0 1Z"],
    ["#bd2140","M0 0L-14-21L-2-10L-5-26L3-10L11-21L4 0Z"]
  ];
  const stamen = [
    ["#ffcf39","M-4 0A4 4 0 1 0 4 0A4 4 0 1 0-4 0"],
    ["none","M0 0Q-1-9 8-19",cream,2.8],
    ["#ffcb32","M3-22a3 3 0 1 0 .1 0m5-5a3 3 0 1 0 .1 0m5 5a3 3 0 1 0 .1 0m-4 5a2 2 0 1 0 .1 0"]
  ];
  const jasmine = [
    [cream,"M0 2C-8-3-13-19-2-21Q11-23 9-13Q8-3 0 2Z"],
    [gold,"M0 2Q-3-4-3-11Q3-8 3-1Z"]
  ];
  const spike = "M-2-45L7-54L14-45L25-49L27-37L38-39L38-27L49-26L45-15L55-9L49 1L57 9L49 16L53 28L42 29L42 41L31 40L27 52L17 47L10 57L1 50L-8 57L-15 48L-27 53L-31 42L-42 43L-42 31L-53 28L-49 17L-57 11L-49 2L-55-7L-46-13L-49-24L-38-25L-38-37L-27-35L-24-47L-13-42L-8-52Z";
  const fruit = [
    ["#85542f","M-6-40Q1-56-6-67Q-5-71 6-72Q11-62 5-39Z",ink,3.4],
    ["#71b938","M2-51Q6-82 40-72Q31-51 2-51Z",ink,3.4],
    ["none","M2-51Q12-63 26-66",ink,2.4],
    ["#91cb3d",spike,ink,3.7],
    ["#478e36","M-50 17L-39 23Q-26 42 1 41Q41 37 43-6L49 1L54 9L47 15L50 26L40 27L40 39L30 38L26 49L16 45L9 54L1 48L-8 54L-15 46L-26 50L-30 40L-40 41L-40 30L-51 27L-47 17Z"],
    ["#c9e857","M-46 0L-39-12L-36-9L-32-25L-25-21L-19-36L-14-29L-7-40L-5-30Q-27-14-34 7Z"]
  ];
  const custard = [
    ...fruit,
    [cream,"M0-40C-17-37-42-15-40 11Q-38 44 1 43Q39 44 40 11C42-14 20-35 0-40Z",ink,2.7],
    ["#e49216","M-5-26Q7-23-1-1Q-5 4 0 15Q6 35-14 33C-40 31-34-15-5-26ZM10-21Q33-8 31 14Q30 33 8 30C16 13 3 10 7-3Z",ink,2.2],
    ["#ffce29","M-5-25Q1-18-6 0Q-8 6-5 13Q1 30-16 28C-40 24-29-15-5-25ZM11-20Q31-4 26 16Q25 23 12 25C17 11 5 8 9-3Z"],
    ["none","M-14-11Q-23-4-23 8M-22 15L-21 17M17-6Q21-1 21 4","#fff7ac",4.8]
  ];
  const sunny = [
    ...fruit,
    ["#fffbd9","M-1-35C-14-33-40-13-36 13Q-31 43 2 42Q36 40 37 12Q36-18-1-35Z",ink,2.8],
    ["#ffb419","M0-26C-43-4-35 37 1 35C36 34 42-3 0-26Z"],
    ["#ffdd44","M0-26C-41-5-32 31-2 30Q26 28 26 6Q24-12 0-26Z"],
    ["none","M-20 0Q-17-7-11-9",cream,4.2],
    [ink,"M-15 7a3.3 4.7 0 1 0 6.6 0a3.3 4.7 0 1 0-6.6 0M9 7a3.3 4.7 0 1 0 6.6 0a3.3 4.7 0 1 0-6.6 0"],
    ["none","M-5 13Q0 21 5 13",ink,2.7],
    ["#ff8871","M-24 14a4.8 2.8 0 1 0 9.6 0a4.8 2.8 0 1 0-9.6 0M15 14a4.8 2.8 0 1 0 9.6 0a4.8 2.8 0 1 0-9.6 0"]
  ];
  const sparkle = [[cream,"M0-15C1-6 5-1 13 0Q1 2 0 15Q-2 2-13 0Q-2-1 0-15Z"]];
  const dot = "M-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0";
  const moon = [
    ["#ffce62","M27-39A48 48 0 1 0 48 3C21 36-19-11 27-39Z"],
    ["#fff5bb","M27-39Q-9-51-28-21C-51 27 12 66 48 3C21 36-19-11 27-39Z"]
  ];
  const cloud = [
    ["#8380da","M-5 0Q10-35 30-26C45-71 104-63 107-23Q130-30 149-1Q128 11 97 6C70 33 30 19-5 0Z"],
    ["#535ebc","M-8 11Q9-28 33-18C53-62 97-55 106-11C143-16 180 17 161 110H-10Z"],
    ["none","M0-1Q14-23 32-18Q54-60 90-39","#aca0f5",1.8]
  ];

  function blossoms(stamp, x, y, angle, size, small = false) {
    for (let i = 0; i < 5; i++) stamp(small ? jasmine : petal,x,y,angle + 72*i,size);
    stamp(small ? [[gold,dot]] : stamen,x,y,angle,size);
  }
  function garden(stamp, pink) {
    // Compose from the corners inwards. The bottom centre stays open for text.
    const foliage = pink ? ["blue","sage","fern"] : ["fern","lime","teal"];
    const branches = [
      [0,-8,11,1.42,0],[9,-19,42,1.48,1],[-3,8,82,1.5,2],[-10,-4,60,1.48,0],
      [-2,0,166,1.56,2],[-28,-18,130,1.25,0],[-3,-5,94,1.47,1],[-3,-4,151,1.3,1],
      [-2,16,114,1.33,0],[6,-2,-82,1.5,0],[13,-3,-25,1.41,2],[-14,-10,-44,1.34,1],
      [-18,-6,-92,1.45,2],[-8,-4,-163,1.38,1],[-8,-9,-120,1.38,0],[-3,-12,-179,1.15,0],
      [12,-1,-4,1.28,0],[13,-3,-63,1.26,1]
    ];
    for (const [x,y,a,k,i] of branches) stamp(leaves[foliage[i]],x,y,a,k);
    if (pink) {
      stamp(leaves.teal,2,1,14,1.26);
      stamp(leaves.sage,1,4,80,1.32);
      blossoms(stamp,36,42,-10,1.47);
      blossoms(stamp,-39,-46,-42,1.52);
      blossoms(stamp,106,18,15,.96,true);
      blossoms(stamp,-106,-24,40,1.19,true);
      blossoms(stamp,-16,-125,0,.96,true);
      blossoms(stamp,24,119,17,.9,true);
    } else {
      stamp(custard,38,36,32,1.01);
      stamp(sunny,-54,-53,-16,1.07);
      blossoms(stamp,-126,-26,16,.99,true);
      blossoms(stamp,102,21,-10,.78,true);
    }
    blossoms(stamp,-48,47,-51,1.12);
    blossoms(stamp,44,-45,-5,1.16);
    blossoms(stamp,-95,22,14,.86,true);
    blossoms(stamp,97,-21,38,.92,true);
    blossoms(stamp,16,-94,0,.78,true);
    blossoms(stamp,-16,97,16,.74,true);
  }
  function sky(stamp) {
    stamp(cloud,-2,56,174,1.26);
    stamp(cloud,152,28,181,1.5);
    stamp(moon,47,40,-10,.82);
    stamp(cloud,-162,-6,-10,1.36);
    stamp(cloud,-72,-39,-23,1.05);
    stamp(cloud,0,-26,8,1.37);
    stamp(cloud,-2,-47,-20,1.04);
    const star = [["#ffc877","M0-22L5-7L21-7L8 3L12 18L0 9L-13 17L-9 2L-21-8L-5-7Z"]];
    stamp(star,-57,53,10,1.2);
    stamp(star,-125,19,-8,.6);
    stamp(star,43,-72,-15,1.45);
    stamp(star,-54,-85,15,.77);
  }
  function paint(name, w, h, stamp) {
    if (name === "tropika") {
      const sun = [["rgba(255,248,166,.26)","M0 0L-78-950H78Z"]];
      for (let a = 0; a < 360; a += 18) stamp(sun, w/2, h/2, a, 1);
    }
    if (name === "malam") sky(stamp);
    else garden(stamp, name === "bunga");
    // Extra sky between corner groups on the long edge of posters and banners.
    for (let y = 285; y < h-236; y += 112) {
      stamp(sparkle,33,y,-8,.86);
      stamp(sparkle,-40,y+28,12,.69);
    }
    for (let x = 300; x < w-240; x += 128) {
      stamp(sparkle,x,29,-10,.65);
      stamp(sparkle,x+44,-36,5,.7);
    }
    const dust = [[{tropika:"#ec9623", bunga:"#d76783", malam:"#ffdc8e"}[name],dot]];
    for (const [x,y,k] of [[143,40,.95],[-155,25,.64],[44,171,1.2],[-44,168,.92],[-36,-192,1.08],[37,-178,.72],[140,-43,.74],[-147,-44,.56],[w/2,28,.46],[-17,217,.55],[14,234,.48]]) {
      stamp(sparkle,x,y,0,k);
      stamp(dust,x+13,y+10,0,k*1.4);
      stamp(dust,x-10,y-13,0,k*.95);
    }
    for (const [x,y] of [[186,26],[-193,46],[w/2-23,39],[26,199],[-19,-220],[-45,228],[52,-118],[17,-161],[-23,-142],[-64,140],[174,-15],[-184,-39]]) {
      stamp(dust,x,y,0,1.25);
    }
  }
  return {paint, includes: key => ["tropika","bunga","malam"].includes(key)};
})();
