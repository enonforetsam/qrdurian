/* The poster library uses original vectors. The tiny gallery cards, full-size
   prints and SVG exports all consume the same path lists through frameArt(). */
const collection = (() => {
  // Label, call to action, composition, subject, paper / ink / accents, lettering.
  const sheets = {
    malaysia: [
      ["Batik Indigo","IMBAS SAYA","batik","lotus","234461 142a48 e2ae58 4e9b98","serif"],
      ["Songket Emas","JEMPUTAN","songket","star","63183a 3e1023 f3bc50 b85545","serif"],
      ["Nyonya Tiles","SELAMAT","tile","daisy","c2eddf 064955 f18c77 218e96","serif"],
      ["Wau Bulan","JOM TERBANG","breeze","kite","9bdcef 0c3256 e94555 ffc342"],
      ["Ketupat Raya","SALAM RAYA","stars","ketupat","124b40 113929 c4e65b ffc744","serif"],
      ["Borneo Canopy","TEROKA","jungle","hornbill","c6ea99 173a35 ffaa21 147761"],
      ["Kopitiam Pagi","KOPI DULU","diner","cup","f7db9c 491f17 c74737 148579","serif"],
      ["Rambutan","BUAH SEGAR","branch","rambutan","ffc592 591f35 d51943 41835a","hand"],
      ["KL Skyline","KUALA LUMPUR","city","towers","192b50 0f2951 ffcc69 5789c6","sharp"],
      ["Pulau Senja","JOM CUTI","beach","palm","ffd096 403255 f1756f 198b87","hand"],
      ["Cameron Tea","MINUM TEH","hills","sprout","e7e69b 14352b 86ba60 35825a","serif"],
      ["Pisang Emas","MAKAN JOM","rays","banana","fff0b4 243d2b ffc323 388944"],
      ["Rafflesia","HUTAN KITA","jungle","rafflesia","16362f 102e25 f04639 437d40","serif"],
      ["Georgetown","JALAN JALAN","garland","lantern","7a162d 4c0f18 fa5734 f6b844","serif"]
    ],
    food: [
      ["Slice Club","ORDER NOW","diner","slice","efb103 422011 dc3f24 32834e","display"],
      ["Cloud Sundae","SWEET MENU","bubbles","ice","f9c9de 571a48 ff6989 49b3bf","hand"],
      ["Sushi Bar","MENU","tide","maki","192937 17252d f07e58 ffca78","serif"],
      ["Bubble Lab","ORDER BOBA","bubbles","boba","d2bfea 422550 fcaf86 825384"],
      ["Ramen Hour","NOODLES","rays","ramen","ffb592 4c1a13 eb4535 ffd147","display"],
      ["The Daily Grind","COFFEE","bean","cup","532820 381a12 d89358 87a68a","serif"],
      ["Hot Off The Grill","ORDER HERE","ticket","burger","ffc83b 401d14 f27125 75a72e","display"],
      ["Cake Shop","TODAY'S MENU","sprinkles","cake","ffe2b0 652444 f36e9c 59bda8","hand"],
      ["Green Matcha","TEA MENU","branch","matcha","d5e78e 153928 96bd50 398767","serif"],
      ["Citrus Press","JUICE BAR","jungle","citrus","fff2b9 194433 f68c16 289365"],
      ["Doughnut Drop","TRY ME","sprinkles","donut","a8e1e4 5a223c fd7298 fbbc4c"],
      ["Baked Today","FRESH BAKES","bakery","croissant","eed6bb 421f14 e59044 7d4027","serif"],
      ["Strawberry Jam","TASTE ME","diner","berry","fce3e1 5b2034 dc3751 428353","hand"],
      ["Pandan Table","VIEW MENU","tile","ketupat","084a41 11362c 92c665 e0ad61","serif"]
    ],
    business: [
      ["Blueprint","PORTFOLIO","blueprint","cube","14386d 0e2752 57d5ef 4284b6","mono"],
      ["Black Label","DISCOVER","deco","diamond","221f27 161621 d8ae69 8d6a46","serif"],
      ["Parcel Post","TRACK ORDER","ticket","box","f1d2a2 332d29 ef7941 7e654e","mono"],
      ["Fresh Studio","BOOK NOW","branch","sprout","eee1c0 2d412d 749265 46694e","serif"],
      ["Contact Card","SAVE CONTACT","bands","card","dff2ff 112f52 1e6ab1 69cbce","sharp"],
      ["Creative Agency","OUR WORK","bauhaus","star","f9e9c9 1d2242 e94d34 2862b6","sharp"],
      ["Modern Maker","CATALOG","loops","cube","292640 1b1736 eb9281 8786e6","mono"],
      ["Local Shop","SHOP NOW","awning","bag","f8ceb6 6a2030 bb354a f9ecbf","display"],
      ["New Message","EMAIL US","breeze","envelope","cdd8fc 231c59 6c70cf fb8c67"],
      ["Network","CONNECT","circuit","chip","142839 0e2533 46e2ca 3787a2","mono"],
      ["Photo Studio","GALLERY","film","camera","ebe6d8 1c2526 e16632 4b5862","sharp"],
      ["Botanical Spa","RESERVE","petals","lotus","d7e2de 294542 d69596 749f87","serif"],
      ["Radiant Reviews","RATE US","rays","star","38316f 1a173c fdc644 ee6b72"],
      ["Help Desk","GET HELP","orbit","speech","99dbf5 112b4d 458cd8 f3ae4c"]
    ],
    wedding: [
      ["Ribbon Vows","RSVP","lace","bow","f6dad7 58283d d7788d b68863","serif"],
      ["Sweet Peony","OUR DAY","petals","peony","f9ece0 622038 e77389 708858","serif"],
      ["Golden Rings","JOIN US","deco","rings","172b42 171b34 e2b964 997849","serif"],
      ["Olive Branch","RSVP","branch","olive","eae9d3 2e462e 9d995d 608964","serif"],
      ["Love Letter","SAVE THE DATE","lace","envelope","eed3c5 5b242e c74457 a27961","hand"],
      ["Tulip Garden","BE OUR GUEST","garden","tulip","f2d8b5 58212c f35353 3d7962","serif"],
      ["Pearl Silk","RSVP","garland","bow","454061 271f45 edb9c8 f8cd87","serif"],
      ["Always","OUR STORY","stars","heart","7c2845 531626 e9788f fba773","hand"],
      ["Lemon Grove","CELEBRATE","branch","citrus","dfeabb 204434 e9b926 3a824d","serif"],
      ["Summer Wed","RSVP","beach","shell","f4e5c6 254550 d79084 64988e","serif"],
      ["Gilded Garden","JEMPUTAN","batik","peony","264337 283525 f5bb6e 7c9d72","serif"],
      ["Something Blue","WEDDING","tile","rings","cedff1 1a345e 4572ab d4a658","serif"],
      ["Lavender Fields","JOIN US","garden","lavender","e9def2 382654 a583c1 699683","serif"],
      ["More Amore","RSVP","diner","heart","ffd8ca 621624 d4363f f69c80","hand"]
    ],
    event: [
      ["Disco Lights","DANCE","stars","disco","392356 27183e de94ff 826ad9","display"],
      ["Admit One","CHECK IN","ticket","ticket","ffd788 422321 e05133 893232","mono"],
      ["Party Pop","JOIN US","sprinkles","balloon","addff8 1f3054 fa6876 f6b533","hand"],
      ["Vinyl Set","LISTEN","loops","record","f9a184 290e2b de3b5f 4539a2","display"],
      ["Film Night","TICKETS","film","clap","202331 111621 e4514a fdc958","sharp"],
      ["New Year","COUNTDOWN","fireworks","star","202048 14152c fbc557 f07691","serif"],
      ["Launch Day","SIGN UP","orbit","rocket","c9ccfc 2c2053 f9654d 6777c5","mono"],
      ["Birthday Wish","MAKE A WISH","garland","cake","f9d1dc 5c254c f35d85 4758b0","hand"],
      ["After Dark","LINEUP","electric","bolt","230c3e 200c31 f4ed30 df55e5","sharp"],
      ["Festival Pass","ENTER","rays","sun","ffdd63 452132 f35d41 159993","display"],
      ["Live Show","LIVE SHOW","bands","mic","252350 171842 72cfee eb6fb5","display"],
      ["Night Market","JOIN US","awning","lantern","402536 381825 fd794b f6b54d","serif"],
      ["Treasure Hunt","START HERE","breeze","map","f4d899 462919 df4e44 4c9275"],
      ["Island Gig","SET TIMES","tide","record","9be2d9 123b49 ec6444 16849e"]
    ],
    personal: [
      ["Purr Friend","FIND MY HOME","bubbles","cat","fbd7a4 422238 e38a42 ae6f54","hand"],
      ["Paw Print","CALL HOME","branch","dog","c9d9bc 2d3c2e b67b46 5f9173"],
      ["Big Adventure","MY TRIP","hills","tent","fad8b5 1b3745 649279 2d6f68","hand"],
      ["Postcard","SAY HELLO","ticket","envelope","c0e1e6 1a3954 de524e 33789f","mono"],
      ["Space Walk","EXPLORE","orbit","planet","181c3e 121735 cfb5ff 5b83db","sharp"],
      ["Pool Day","MY PHOTOS","beach","sun","b1edee 113942 ffaf39 189fae"],
      ["My Mixtape","PLAY ME","electric","cassette","f5b8df 402149 ea457b 6545bc","mono"],
      ["Art Journal","MY ART","bauhaus","pencil","f1e8d9 171f32 f49729 199ea4","hand"],
      ["Book Club","READ MORE","lace","book","633347 442033 eeb96f b6786b","serif"],
      ["Home Sweet Home","WELCOME","garden","house","f3eacf 20392c f28972 498063"],
      ["Spring Diary","MY LINKS","petals","daisy","c6ebef 22414f ffc338 58a17d","hand"],
      ["Koi Pond","FOLLOW ME","tide","koi","153e51 163750 fc7742 2e9091","serif"],
      ["Star Player","JOIN GAME","circuit","pad","d2f576 203120 76853d 488b65","sharp"],
      ["Grow Together","CONTACT ME","jungle","mushroom","e2dba9 2e3424 e35332 4c8656","hand"]
    ]
  };

  const faces = { serif:"Playfair Display", hand:"Caveat", display:"Bebas Neue", mono:"Space Mono" };
  const looks = [], textures = {}, designs = new Map();
  for (const [category, rows] of Object.entries(sheets)) {
    for (const [label,cap,composition,subject,palette,font] of rows) {
      const [bg,fg,a,b] = palette.split(" ").map(c => "#" + c);
      const dark = parseInt(bg.slice(1,3),16) + 2*parseInt(bg.slice(3,5),16) + parseInt(bg.slice(5),16) < 520;
      const name = label.toLowerCase().replace(/ /g,"-"), tex = "art-" + name;
      const base = (font === "serif" || font === "hand") ? "#fffcf3" : "#ffffff";
      const square = font === "sharp" || font === "mono" || name === "sushi-bar" || name === "pearl-silk";
      looks.push({
        category, name, label, tex, bg, base, fg, cap, font:faces[font] || "Urbanist",
        out:dark ? a : fg, capc:dark ? "#fff8df" : fg,
        corner:square ? "square" : font === "hand" ? "dot" : "extra-rounded",
        dot:square ? "square" : font === "display" ? "extra-rounded" : "rounded",
        ink:"sharp"
      });
      textures[tex] = label;
      designs.set(tex, {composition,subject,ink:fg,a,b,bg,dark});
    }
  }

  const cream = "#fff7dc";
  const fill = (d,color) => [color,d];
  const line = (d,color,width=2) => ["none",d,color,width];
  const circle = (x,y,r) => "M"+(x-r)+" "+y+"a"+r+" "+r+" 0 1 0 "+(r*2)+" 0a"+r+" "+r+" 0 1 0 "+(-r*2)+" 0Z";
  const heart = "M0 32C-66-8-19-48 0-20C19-48 66-8 0 32Z";
  const star = "M0-38 12-13 38-10 19 9 24 35 0 22-24 35-19 9-38-10-12-13Z";
  const spark = "M0-30Q3-3 23 0Q3 3 0 30Q-3 3-23 0Q-3-3 0-30Z";
  const leaf = "M-27 23Q-44-23 33-30Q29 34-27 23Z";
  const sprig = "M0 35Q-44 21-31-4Q-3-1 0 35M1 23Q3-14 35-17Q44 10 1 23M-2 5Q-29-27-5-40Q17-33-2 5";
  const petal = "M0 2C-38-40 38-40 0 2";
  const seed = "M0 12C-24-28 23-28 0 12Z";

  // Stamps use a local origin at the centre of the drawing. Paths stay as
  // vectors for print and are reused without conversion on the Canvas.
  function subjectArt({subject,ink,a,b,bg,dark}) {
    const draw = (path,color=a) => [color,path,ink,2.5];
    const pen = (path,width=2) => line(path,ink,width);
    const paper = path => draw(path,cream);
    const black = path => fill(path,ink);
    const gold = "#ffc752", red = "#ea473b";
    switch(subject) {
      case "lotus": return [
        draw("M0 30Q-34 37-42-5Q-17-8 0 30M0 30Q34 37 42-5Q17-8 0 30",b),
        draw("M0 30Q-35 21-24-30Q3-22 0 30M0 30Q35 21 24-30Q-3-22 0 30"),
        paper("M0 31Q-27-6 0-41Q27-6 0 31"),
        pen("M-15-15-6 20M15-15 6 20M0-19V16"),draw(circle(0,-18,4))];
      case "star": return [draw(star),fill(spark,cream)];
      case "kite": return [
        pen("M0 18Q12 44-12 41T-20 66"),
        draw("M0-41C-4-17-39-32-44 7Q-23-7 0 18Q23-7 44 7C39-32 4-17 0-41"),
        draw("M0 4C-8 31-32 10-37 8Q-26 35 0 31Q26 35 37 8C32 10 8 31 0 4",b),
        draw("M0-26-11-6 0 15 11-6Z",b),fill(circle(-22,-7,5)+circle(22,-7,5),cream),
        pen("M0-46V30M-35-10Q0-28 35-10")];
      case "ketupat": return [
        draw("M0-19Q-20-43 3-44T0-19M1 17-7 43-22 38-2 15M7 15 21 33 8 42 2 17",b),
        draw("M0-33 35 0 0 33-35 0Z"),
        fill("M0-33 12-22 0-11-12-22ZM0-11 12 0 0 11-12 0ZM0 11 12 22 0 33-12 22ZM-23-11-12 0-23 11-35 0ZM23-11 35 0 23 11 12 0Z",b),
        pen("M-23-11 12 22M-12-22 23 11M-23 11 12-22M-12 22 23-11",1.5)];
      case "hornbill": return [
        black("M-34 37Q-49 17-18-12Q-4-33 16-12Q23 3 8 10L13 40Q-7 49-34 37"),
        fill("M-34 37Q-20 48 13 40L11 30Q-9 35-37 25",cream),
        draw("M2-14Q-10-36 28-39Q9-27 26-18Z",red),
        draw("M3-16Q29-19 44-29Q46 3 5 4Z"),pen("M11-7Q26-6 40-19"),
        fill(circle(-9,-7,7),cream),black(circle(-8,-7,3)),line("M-25 19Q-19 4-8 4",b,3)];
      case "cup": return [
        draw("M-42 23Q0 51 42 23Q0 16-42 23",b),paper("M25-8Q56-18 40 4Q32 15 22 14L25 7Q45-4 26-2Z"),
        paper("M-32-13Q-30 29-8 25H8Q30 29 32-13Z"),
        draw("M-32-13C-32-25 32-25 32-13S-32-1-32-13",ink),
        line("M-25-13Q-17-18-4-17",cream),fill(circle(0,9,7),a),fill(circle(0,9,3),cream),
        line("M-7-25Q-15-29-8-35M6-25Q-3-30 5-41",dark?cream:ink,3)];
      case "rambutan": return [
        draw(leaf,b),draw(circle(-3,8,29)),
        pen("M-27-6Q-43-12-37-23M-15-14Q-13-34-22-31M-6-15Q6-31-3-37M-23 3Q-41 13-42 2M12-11Q22-25 28-16M14 1Q38-9 36 6M18 14Q42 23 32 30M-28 16Q-46 21-36 29M-11 31Q-9 47-17 43M5 28Q25 46 10 43",3),
        line("M-12-4Q-21-10-17-15M0 0Q6-12 10-6M1 16Q9 10 11 19M-12 19Q-12 9-19 9",gold,3)];
      case "towers": return [
        draw("M-36 40V-7H-32V-19H-29V-28H-25L-21-44-17-28H-13V-19H-10V-7H-6V40ZM6 40V-7H10V-19H13V-28H17L21-44 25-28H29V-19H32V-7H36V40Z",b),
        draw("M-6 8H6V14H-6ZM-6 18 0 14 6 18 6 25 0 18-6 25Z"),
        line("M-33 0H-9M-33 8H-9M-33 16H-9M-33 24H-9M-33 32H-9M9 0H33M9 8H33M9 16H33M9 24H33M9 32H33M-23-19H-19M19-19H23",cream,3)];
      case "palm": return [
        draw("M-8-17Q13 9 5 40H18Q23 7-8-17"),
        draw("M-8-16Q-30-54-42-15Q-29-25-12-14Q-44-18-38 15Q-25-5-10-10Q-28-1-13 27Q-12 3-3-10Q15 1 26 11Q30-11 0-15Q17-27 37-20Q13-50-7-19Z",b),
        draw(circle(-10,-10,5)+circle(0,-13,6)),pen("M9 11 15 10M10 20H16M10 30 16 31")];
      case "sprout": return [draw(sprig,b),line("M1 39Q0-6-4-29M1 23 26-8M0 35-23 4",cream)];
      case "banana": return [
        draw("M-33-21Q-10 12 13-18L15-27H20Q31 16-5 22Q-34 25-33-21"),
        draw("M-27-5Q8 28 20-22H29L28-10Q34 35-9 35Q-29 28-27-5"),
        line("M-16 20Q8 34 20 0",cream,4),black("M11-29V-34H20V-29ZM16-24V-28H31V-24Z")];
      case "lantern": return [
        draw("M-13-35H13V26H-13Z",b),draw(circle(0,-6,28)),
        line("M-8-32Q-32-5-8 20M8-32Q32-5 8 20M0-32V20M0 27V44M-5 27V40M5 27V40",b,3),
        pen("M0-36V-46M-14-30H14M-14 21H14")];
      case "slice": return [
        draw("M-37-22Q0-50 37-22L0 40Z",gold),
        draw("M-39-26Q0-55 39-26Q44-11 31-14Q0-31-31-14Q-44-11-39-26"),
        draw(circle(-15,-7,7)+circle(13,-6,7)+circle(-2,11,6)),line("M-4-6 1-12M6 4 10 6",b,4)];
      case "ice": return [
        draw("M-21 0 0 43 21 0Z",gold),pen("M-7 3 6 27M9 4-6 28M-16 9-4 28M14 12 4 29"),
        paper(circle(-12,-8,16)),draw(circle(13,-8,16),b),draw(circle(0,-24,16)),line("M-8-29-4-33",cream,4)];
      case "maki": return [
        draw("M-35-11V14C-35 39 35 39 35 14V-11Z",b),
        paper("M-35-11C-35-40 35-40 35-11S-35 18-35-11"),
        draw("M-17-11Q-7-26 15-16Q20 2-17-4Z"),pen("M-20 11V25M-11 14V22M19 12V24")];
      case "boba": return [
        draw("M2 4 10-42H18L10 4Z",b),draw("M-24-20H24L18 37H-18Z"),paper("M-30-23H30V-16H-30Z"),
        black(circle(-10,26,5)+circle(4,28,4)+circle(11,18,5)+circle(-2,14,5)+circle(-12,8,4)+circle(6,5,4)),line("M-17-10-16-3",cream,4)];
      case "ramen": return [
        pen("M-23-5 28-40M-20-7 34-32",4),draw("M-40 0C-39-23 38-20 40 0Z",b),paper(circle(13,-10,12)),fill(circle(13,-11,6),gold),
        draw("M-40-4H40Q34 32 11 30V35H-11V30Q-34 32-40-4Z"),line("M-33 4H33M-28 11H28",cream,3),
        line("M-21-2V-26Q-14-32-14-23V1M-9 2V-25Q-3-30-3-24V-2",b,4)];
      case "burger": return [
        draw("M-36-6C-37-39 35-42 36-6ZM-37 14H37Q38 31 24 31H-24Q-38 31-37 14Z"),
        black("M-37 4H37Q44 10 37 15H-37Q-46 10-37 4"),
        draw("M-38-5H38Q47 10 30 3T10 4T-11 2T-31 4Q-46 8-38-5",b),
        line("M-20-16-18-19M-7-22-3-21M7-16 9-18M17-20 21-18",cream,3)];
      case "cake": return [
        draw("M-35-10H35V31H-35Z"),line("M-32 16H32",cream,6),paper("M-35-13H35V-1Q29 11 21 0T6 1T-9 0T-24 0T-35-1Z"),
        draw("M-5-13V-32H5V-13Z",b),draw("M0-32Q-14-35 2-45Q13-34 0-32",gold)];
      case "matcha": return [
        paper("M-39-8Q-37 31-12 30V35H12V30Q37 31 39-8Z"),
        draw("M-39-8C-39-34 39-34 39-8S-39 18-39-8",b),pen("M5-8 29-40M-8-7 22-33 14-5",3),line("M-29-7-20-11M-9 0-14-1",cream,3)];
      case "citrus": return [
        draw(leaf,b),draw(circle(0,6,32)),line(circle(0,6,25)+"M0-19V31M-25 6H25M-18-12 18 24M18-12-18 24",cream,3)];
      case "donut": return [
        draw(circle(0,0,35),b),draw("M-30-4Q-32-25-14-25Q-1-35 13-27Q31-27 30-6Q35 11 23 17Q20 28 7 23Q-6 34-17 22Q-35 16-30-4"),
        draw(circle(0,0,12),bg),line("M-20-13-15-17M9-20 16-17M-21 6-18 10M15 12 21 7",cream,4)];
      case "croissant": return [
        draw("M-32 30C-72-41 70-46 32 30Q0-10-32 30"),
        draw("M-34-14Q-26-27-19-24L-8 9-21 20Z M34-14Q26-27 19-24L8 9 21 20Z"),
        draw("M-18-25Q0-38 18-25L10 10Q0 6-10 10Z"),line("M-10-21Q1-25 9-21M-26-14-21-19M26-14 21-19",cream,3)];
      case "berry": return [
        draw("M0 40C-70-15-12-31 0-21C12-31 70-15 0 40"),draw("M0-20-13-39 1-35 6-20 22-32 18-19 31-12 10-10 4-1-6-11-28-13-20-26Z",b),
        line("M-19-2V2M-4 0V4M14-4V0M-10 12V15M7 11V14M0 22V26",cream,3)];
      case "cube": return [
        draw("M0-40 34-20V20L0 40-34 20V-20Z"),draw("M0 0 34-20V20L0 40Z",b),paper("M0-40 34-20 0 0-34-20Z"),
        pen("M-16-10V10L0 20 16 10V-10L0-20Z")];
      case "diamond": return [
        draw("M-42-8-23-30H23L42-8 0 34Z"),
        pen("M-42-8H42M0 34-20-8 0-30 20-8 0 34M-20-8-23-30M20-8 23-30"),
        fill("M0-6H17L0 26Z",cream)];
      case "box": return [
        draw("M0-38 35-19V18L0 39-35 18V-19Z"),draw("M0 0 35-19V18L0 39Z",b),
        paper("M0-38 35-19 0 0-35-19Z"),draw("M-22-26 12-7V6L19 2V-11L-15-30Z"),
        pen("M-28 9-17 15M-28 14-11 23")];
      case "card": return [
        draw("M-33-26H33Q40-26 40-19V19Q40 26 33 26H-33Q-40 26-40 19V-19Q-40-26-33-26Z"),
        fill(circle(-18,-7,8)+"M-30 13Q-18-7-6 13Z",cream),line("M2-8H27M2 1H20M2 10H27",cream,4)];
      case "bag": return [
        draw("M-26-17H26L34 36H-34Z"),pen("M-13-7V-25Q0-49 13-25V-7",4),
        line("M-15 8Q0 29 15 8",cream,4)];
      case "envelope": return [
        paper("M-39-27H39V27H-39Z"),pen("M-39 27-8-3M39 27 8-3"),
        draw("M-39-27H39L0 8Z",b),draw("M0 14C-28-3-7-13 0-5C7-13 28-3 0 14")];
      case "chip": return [
        line("M-30-36V-23M-11-36V-23M11-36V-23M30-36V-23M-30 36V23M-11 36V23M11 36V23M30 36V23M-39 0H39",a,5),
        draw("M-33-25H33V25H-33Z",b),draw("M-20-14H20V14H-20Z"),pen("M-12-6V6H12",3)];
      case "camera": return [
        draw("M-39-18H-18L-12-28H11L17-18H39V30H-39Z",b),line("M-37-3H37",cream,6),
        paper(circle(0,5,20)),draw(circle(0,5,14)),fill(circle(-4,1,4)+"M21-13H33V-8H21Z",cream)];
      case "speech": return [
        draw("M-13 23C-65 10-35-32 0-32C50-32 56 29 1 26L-22 39Z"),
        fill(circle(-19,-2,5)+circle(0,-2,5)+circle(19,-2,5),cream)];
      case "bow": return [
        draw("M-6 0Q-6 20-30 30L-16 28-16 40Q2 24 2 3Q8 34 22 39L20 28 34 28Q13 17 7 0"),
        draw("M0 0Q-38-42-38-17V13Q-38 27 0 0Q38 27 38 13V-17Q38-42 0 0Z"),
        pen("M-28-10Q-12-7-7 0L-23 7M28-10Q12-7 7 0L23 7"),draw(circle(0,0,9))];
      case "rings": return [
        line(circle(-14,6,23)+circle(14,6,23),b,8),
        line(circle(-14,5,23)+circle(14,5,23),a,5),draw("M-29-28-22-36H-8L-1-28-14-15Z",cream),pen("M-29-28H-1M-22-36-14-15-8-36")];
      case "olive": return [
        fill("M-23 18Q-44-3-35-25Q-19-17-23 18M-18 9Q-17-23 0-34Q5-7-18 9M-24 29Q-4 9 29 18Q13 36-24 29M-3 3Q12-14 37-12Q20 9-3 3",b),
        pen("M-30 42Q-18 9 23-25"),draw(circle(12,-20,8)+circle(0,8,7)+circle(-28,9,7))];
      case "tulip": return [
        draw("M-2 35Q-29 29-27-4Q-9 1-2 35M2 40Q4 5 32 3Q33 30 2 40",b),pen("M0-7V39",4),
        draw("M-26-38-11-28 0-43 12-28 26-38Q34 2 0 7Q-32 4-26-38"),
        pen("M12-28Q-4-15-5 1M-11-28Q-4-23 1-15")];
      case "heart": return [draw(heart),line("M-24-11Q-23-21-13-21",cream,4)];
      case "shell": return [
        draw("M0 33-35 3Q-46-13-31-16Q-26-33-14-27Q0-45 14-27Q26-33 31-16Q46-13 35 3Z"),
        line("M-31-15-5 26M-14-26-2 24M14-26 2 24M31-15 5 26",cream,2),paper("M-12 36Q0 16 12 36Z")];
      case "lavender": return [
        line("M0 42V-25M-1 35-23-12M0 35 24-17",b,3),
        fill("M0 36Q-26 40-35 15Q-16 17 0 36M0 38Q11 12 31 10Q26 32 0 38",b),
        draw(circle(0,-37,6)+circle(-5,-26,6)+circle(6,-26,6)+circle(-4,-15,5)+circle(5,-15,5)+circle(24,-19,6)+circle(-24,-14,5)+circle(-19,-4,5)+circle(19,-7,5))];
      case "disco": return [
        draw(circle(0,0,35)),fill("M0-35H11V-14H0ZM-16-14H0V0H-16ZM0 0H16V14H0ZM-16 14H0V31H-9ZM16-14H31V0H16Z",cream),
        pen("M0-35V35M0-35C-22-35-22 35 0 35M0-35C22-35 22 35 0 35M-35 0H35M-32-14H32M-32 14H32")];
      case "ticket": return [
        draw("M-39-24H39V-9Q23 0 39 9V24H-39V9Q-23 0-39-9Z"),
        line("M14-21V-13M14-6V5M14 13V21",cream,3),fill("M-9-15-4-6 7-5-2 3 1 14-9 9-19 14-17 3-25-5-14-6Z",cream)];
      case "balloon": return [
        pen("M-1 22C-23 40 17 39-4 51"),draw("M0 20C-48-3-23-39 0-39C23-39 48-3 0 20L6 25H-6Z"),line("M-15-11Q-18-24-6-27",cream,4)];
      case "record": return [
        draw(circle(0,0,37),ink),line(circle(0,0,31)+circle(0,0,25),b),draw(circle(0,0,17)),fill(circle(0,0,5),cream),
        line("M-28-12Q-25-23-13-28M29 9Q25 21 12 28",cream,3)];
      case "clap": return [
        draw("M-35-8H35V30H-35Z"),paper("M-36-8H36V3H-36ZM-36-8-39-19 29-40 32-29Z"),
        pen("M-31-6-22 1M-13-6-4 1M5-6 14 1M23-6 32 1M-32-19-22-14M-15-24-6-19M1-29 11-24M16-34 26-29",5),
        line("M-24 12H24M-24 21H3",cream,3)];
      case "rocket": return [
        draw("M-6 12Q-17 39 0 43Q16 39 6 12",gold),draw("M-10-6Q-31 3-25 27L0 14 25 27Q31 3 10-6"),
        paper("M-11 19Q-26-14 0-43Q26-14 11 19Z"),draw(circle(0,-5,8),b),draw("M-12-23 0-43 12-23Z")];
      case "bolt": return [draw("M-2-39H29L6-8H30L-22 42-8 5H-32Z")];
      case "sun": return [
        draw("M0-41 9-24 24-33 24-13 40-11 28 3 40 14 20 17 20 36 4 25-6 41-12 24-31 30-25 12-41 6-25-5-36-20-16-19-15-38Z"),
        paper(circle(0,0,23)),black(circle(-8,-4,3)+circle(8,-4,3)),pen("M-10 6Q0 17 10 6")];
      case "mic": return [
        draw("M-11-6-5 36H5L11-6Z",b),draw(circle(0,-18,19)),pen("M-16-12H16M-16-22H16M-5-33V-7M5-33V-7"),line("M0 36Q0 53 16 47",a,3)];
      case "map": return [
        paper("M-38-18-14-25 14-18 38-25V23L14 30-14 23-38 30Z"),pen("M-14-25V23M14-18V30"),
        draw("M0 7C-23-17-24-37 0-37C24-37 23-17 0 7Z"),paper(circle(0,-21,7)),line("M-28 15Q-25 8-18 15T3 15T28 8",b,3)];
      case "cat": return [
        draw("M-31-6-34-37-11-23Q0-26 11-23L34-37 31-6Q46 30 0 32Q-46 30-31-6Z"),
        black(circle(-14,-1,4)+circle(14,-1,4)+"M-5 5H5L0 10Z"),pen("M0 10Q-5 19-10 12M0 10Q5 19 10 12M-23 6-42 3M-23 12-40 16M23 6 42 3M23 12 40 16")];
      case "dog": return [
        paper(circle(0,0,32)),draw("M-20-27C-60-38-37 27-28 9L-14-25ZM20-27C60-38 37 27 28 9L14-25Z"),
        draw("M-6 14H6Q6 33-2 29Q-9 28-6 14",red),black(circle(-13,-5,4)+circle(13,-5,4)+"M-7 4Q0 0 7 4Q0 18-7 4"),pen("M-12 11Q0 22 12 11")];
      case "tent": return [
        draw("M-41 27-14-29H14L42 27Z"),paper("M-12 27 14-29 42 27Z"),draw("M4 27 14-5 27 27Z",b),pen("M9-39 14-29 20-39M-45 31H45M-14-29-40 0")];
      case "planet": return [
        draw(circle(0,0,29)),line("M-31-4C-65 15 62 15 31-4",b,7),line("M-31-4C-65 15 62 15 31-4",cream,3),
        fill(circle(-11,-13,6)+circle(15,-7,3)+circle(11,16,5),b)];
      case "cassette": return [
        draw("M-40-27H40V27H-40Z"),paper("M-33-21H33V8H-33Z"),draw("M-23 27-19 14H19L23 27Z",b),
        black(circle(-19,-6,8)+circle(19,-6,8)),pen("M-11-10H11V-3H-11Z")];
      case "pencil": return [
        draw("M-12-36H12V20L0 42-12 20Z"),paper("M-12 20H12L0 42Z"),draw("M-12-36H12V-22H-12Z",b),
        black("M-4 33H4L0 42Z"),pen("M-5-21V19M6-21V19")];
      case "book": return [
        draw("M-38-25H38V31H-38Z"),paper("M0-23Q-10-35-33-29V25Q-10 19 0 30Q10 19 33 25V-29Q10-35 0-23Z"),
        pen("M0-23V30M-26-16Q-11-17-7-12M-26-6Q-11-7-7-2M-26 4Q-11 3-7 8M26-16Q11-17 7-12M26-6Q11-7 7-2M26 4Q11 3 7 8")];
      case "house": return [
        paper("M-30-5 0-28 30-5V32H-30Z"),draw("M-40-5 0-40 40-5 34 2 0-26-34 2Z"),
        draw("M-6 32V6H6V32ZM-23 0H-13V11H-23ZM13 0H23V11H13Z",b)];
      case "koi": return [
        draw("M10 10Q22 10 35 1Q41 16 25 23Q19 36 4 39L10 10"),
        paper("M-32-34Q8-34 12 9Q15 20 23 25Q-41 12-32-34Z"),
        fill("M-24-12Q-18-29-3-18L5-5Q-10 11-24-12M1 13Q7 6 12 11L16 19Z",a),black(circle(-24,-23,3))];
      case "pad": return [
        paper("M-22-26H22C37-26 53 27 33 27Q24 27 15 16H-15Q-24 27-33 27C-53 27-37-26-22-26"),
        pen("M-21-13V5M-30-4H-12",6),draw(circle(15,1,5)),draw(circle(26,-10,5),b)];
      case "mushroom": return [
        paper("M-10 0H10L16 29Q0 42-16 29Z"),draw("M-37 3C-37-50 37-50 37 3Q0 11-37 3Z"),
        fill(circle(-22,-9,6)+circle(-5,-23,7)+circle(13,-9,5)+circle(20,-22,4),cream),black(circle(-4,20,2)+circle(4,20,2))];
      // The flower heads use rotated layers assembled in paint().
      default: return [];
    }
  }

  function paint(key,w,h,stamp) {
    const design = designs.get(key);
    if (!design) return;
    const {composition,subject,ink,a,b,bg,dark} = design;
    const contrast = dark ? cream : ink;
    const put = (drawing,x,y,degrees=0,size=1) => stamp(drawing,x,y,degrees,size);
    const dot = (x,y,r,color) => put([fill(circle(0,0,r),color)],x,y);
    const gleam = (x,y,size,color=contrast) => put([fill(spark,color)],x,y,8,size);
    const shape = subjectArt(design);
    const ring = (x,y,r,color,width) => put([line(circle(0,0,r),color,width)],x,y);
    const rect = (x,y,width,height,color) =>
      put([fill("M0 0h"+width+"v"+height+"h-"+width+"Z",color)],x,y);
    const bloom = (x,y,size,angle,petals,color,centre) => {
      for (let i=0; i<petals; i++)
        put([[color,petal,ink,1.45]],x,y,angle+i*360/petals,size);
      dot(x,y,8*size,centre);
      ring(x,y,8*size,ink,1.5*size);
    };
    const hero = (x,y,angle=0,size=1) => {
      if (shape.length) put(shape,x,y,angle,size);
      else if (subject === "rafflesia") {
        for (let i=0; i<5; i++)
          put([[a,"M0-6C-49-31 4-61 17-30Q20-14 0-6",ink,2],
               fill(circle(-6,-34,3)+circle(7,-30,3)+circle(-1,-24,2),cream)],x,y,angle+i*72,size);
        dot(x,y,17*size,ink);
        ring(x,y,14*size,"#fe9f58",4*size);
      } else if (subject === "peony") {
        bloom(x,y,1.4*size,angle,10,a,cream);
        bloom(x,y,size,angle+18,8,cream,a);
        bloom(x,y,size*.61,angle,6,a,ink);
      } else bloom(x,y,1.36*size,angle,9,cream,a);
    };
    // Keep the bottom centre open for captions. Full-bleed patterns repeat
    // at fixed print density along all edges, including portrait and wide.
    const foliage = (x,y,angle,k,color=b) =>
      put([fill(leaf,color),line("M-30 26 22-19M-5 5-11-11M4-2 8 11",bg,2.2)],x,y,angle,k);
    const fourCorners = (fn) => {
      fn(0,0,0); fn(w,0,90); fn(w,h,180); fn(0,h,270);
    };
    const glitter = () => {
      for (const [x,y,k] of [[108,22,.5],[-88,95,.35],[19,155,.41],[-46,224,.62],[64,315,.43],[-17,-104,.3],[-118,-23,.28],[101,-39,.46]])
        gleam(x,y,k);
    };
    const confetti = (drawing,step,k) => {
      let i=0;
      const repeat = (x,y) => {
        const t = i++ * 137;
        put(drawing(i),x,y,t,k*(.7+.44*((i*7)%11)/11));
      };
      for (let x=103; x<w-92; x+=step) {
        repeat(x,29+Math.sin(i)*13);
        repeat(x,-23+Math.sin(i)*8);
      }
      for (let y=108; y<h-91; y+=step) {
        repeat(38+Math.sin(i*2)*20,y);
        repeat(-38+Math.sin(i*2)*20,y);
      }
    };
    const cornerPair = (left=-13,right=11,k=1.06) => {
      hero(48,47,left,k);
      hero(-48,-51,right,k);
    };
    const cornerStars = () => {
      gleam(-45,45,.95,a); gleam(-72,25,.42,contrast); dot(-19,70,5,b);
      gleam(47,-47,.94,a); gleam(70,-76,.45,contrast); dot(16,-21,6,b);
    };
    const block = (x,y,k) => { dot(x,y,39*k,b); dot(x,y,31*k,a); };
    switch(composition) {
      case "batik": {
        const paisley = [
          [b,"M-18 2Q-3-41 28-37Q-1-23 13-9Q44 22 10 36Q-35 40-18 2",a,2.5],
          [bg,"M-14 12Q-5-6 8 3Q25 24 1 29Q-17 29-14 12",cream,1.5],
          fill(circle(-2,16,6)+circle(-2,-8,3)+circle(9,-16,2),a)];
        for (let y=141; y<h-90; y+=106) {
          put(paisley,40,y,30); put(paisley,-43,y,210);
          for(let i=0;i<4;i++) { dot(22+i*11,y+51,2.5,cream); dot(-22-i*11,y+51,2.5,cream); }
        }
        for(let x=117; x<w-75; x+=83) {
          bloom(x,28,.72,6,6,a,b); put(paisley,x,-19,75,.65);
          dot(x+34,28,4,cream);
        }
        fourCorners((x,y,t) => put([line("M0 95Q88 87 92 0",a,3),line("M0 104Q99 91 102 0",b,4)],x,y,t));
        hero(39,39,-31); hero(-39,-39,-31); hero(-39,39,31); hero(39,-39,31);
        break;
      }
      case "songket": {
        const diamond = [
          fill("M0-34 28 0 0 34-28 0Z",a),fill("M0-24 19 0 0 24-19 0Z",bg),
          fill("M0-19 5-7 14-7 10 0 14 7 5 7 0 19-5 7-14 7-10 0-14-7-5-7Z",a),
          fill(circle(0,0,4),b)];
        for (const offset of [8,16]) {
          rect(offset,0,2,h,a); rect(-offset,0,2,h,a);
          rect(0,offset,w,2,a); rect(0,-offset,w,2,a);
        }
        for(let y=53; y<h-30; y+=71) {
          put(diamond,48,y); put(diamond,-48,y);
          dot(72,y+32,4,a); dot(-72,y+32,4,a);
        }
        for(let x=111; x<w-80; x+=57) {
          put(diamond,x,37,90,.7); put(diamond,x,-37,90,.7);
        }
        break;
      }
      case "tile": {
        const tile = [
          [bg,"M-29-29H29V29H-29Z",b,3],
          fill("M-28-28H-9L-28-9ZM28-28H9L28-9ZM-28 28H-9L-28 9ZM28 28H9L28 9Z",b),
          fill("M0-28C-14-22-14-5 0 0Q-10-17-28 0Q-10 17 0 0C-14 5-14 22 0 28C14 22 14 5 0 0Q10 17 28 0Q10-17 0 0C14-5 14-22 0-28",a),
          fill(circle(0,0,8),cream),fill(circle(0,0,4),b)];
        const rows = Math.round(h/59), cols = Math.round(w/59);
        for (let i=0; i<cols; i++) {
          put(tile,w*(i+.5)/cols,29,0,w/cols/58);
          put(tile,w*(i+.5)/cols,-29,0,w/cols/58);
        }
        for (let j=1; j<rows-1; j++) {
          put(tile,29,h*(j+.5)/rows,0,h/rows/58);
          put(tile,-29,h*(j+.5)/rows,0,h/rows/58);
        }
        break;
      }
      case "branch":
      case "garden":
      case "jungle": {
        const wild = composition==="jungle", garden = composition==="garden";
        for (let y=112,i=0; y<h-75; y+=wild?63:74,i++) {
          const tilt = i%2?21:86;
          foliage(29,y,tilt,wild?1.42:.88);
          foliage(-29,y,-tilt,wild?1.42:.88);
          if (garden || i%2===0) {
            bloom(50,y+19,.63,0,5,cream,a);
            bloom(-50,y+19,.63,0,5,cream,a);
          } else if (wild) {
            put([fill(sprig,ink)],41,y-26,-8,.58);
            put([fill(sprig,ink)],-42,y-26,14,.58);
          }
        }
        if (!wild) {
          const vine=[line("M0 0C60 68 3 132 30 205S46 337 0 363",b,3)];
          put(vine,9,58); put(vine,-9,-58,180);
        }
        for (let x=109,i=0; x<w-80; x+=81,i++) {
          if (i%2===1) {
            bloom(x,29,.79,0,6,wild?cream:a,ink);
            bloom(x,-22,.64,0,6,cream,a);
          } else {
            foliage(x,22,24,.85); foliage(x,-18,188,.68);
          }
        }
        if (garden) {
          put([fill(sprig,b)],-44,34,13,1.1); put([fill(sprig,b)],43,-50,-32,1.25);
          bloom(-47,53,.69,3,5,cream,a); bloom(44,-43,.68,18,5,cream,a);
        } else {
          foliage(-40,32,2,1.45); foliage(40,-32,182,1.45);
          dot(-60,67,9,a); dot(-34,80,6,a); dot(66,-76,9,a);
        }
        cornerPair(-7,8,1.04);
        break;
      }
      case "city": {
        for (let x=11,i=0; x<w-10; x+=37,i++) {
          const height=10+(i*31)%27, c=i%3?b:ink;
          rect(x,-height,33,height,c);
          for(let j=8;j<height;j+=10) rect(x+6,-j,9,4,a);
        }
        dot(50,50,32,a); dot(64,41,31,bg);
        hero(-46,50,0,1.17); hero(48,-60,0,1.16);
        gleam(-46,-76,.86,a);
        glitter();
        break;
      }
      case "beach": {
        for (let i=0; i<3; i++) {
          const wave=[fill("M0 0Q25-18 50 0T100 0V60H0Z",[cream,a,b][i])];
          for(let x=0;x<w;x+=100) put(wave,x,-39+i*14);
        }
        dot(-53,46,37,a);
        for (const y of [52,61,70]) rect(-94,y,82,3,bg);
        const birds=[line("M0 0Q9-8 20 5Q31-6 39-1M36-16Q45-25 55-15Q65-25 73-19",ink,3)];
        put(birds,w*.43,42); put(birds,26,h*.47,7,.55); put(birds,-62,h*.31,-9,.53);
        hero(45,49,0,1.1); hero(-48,-63,8,1.16);
        break;
      }
      case "hills": {
        const slopes = [fill("M0 0Q53-45 116 5T201 0V70H0Z",b),
          fill("M0 9Q53 40 116 2T201 8V70H0Z",ink),line("M0 13Q53 44 116 6T201 12",a,3)];
        for(let x=0;x<w;x+=200) put(slopes,x,-29);
        dot(-53,55,31,"#f37447");
        for(let i=0; i<4; i++) {
          foliage(23,124+i*81,i%2?12:80,.72);
          foliage(-23,124+i*81,i%2?-8:-85,.74);
        }
        cornerPair(-6,0); break;
      }
      case "diner": {
        const cols=Math.round(w/21), sz=w/cols;
        for(let i=0;i<cols;i++) {
          rect(i*sz,i%2*sz,sz,sz,a); rect(i*sz,-(1+i%2)*sz,sz,sz,a);
        }
        dot(46,48,46,bg); dot(-46,-48,46,bg);
        for(let y=111;y<h-94;y+=51) {
          dot(31,y,7,b); dot(-31,y,7,b);
        }
        gleam(-51,79,.82,b); gleam(51,-79,.82,b);
        cornerPair(-8,6); break;
      }
      case "rays": {
        const ray = [fill("M0 0-13-127Q0-132 13-127Z",b)];
        fourCorners((x,y,t) => {
          for(let j=0;j<5;j++) put(ray,x,y,t+90+j*22.5);
          dot(x,y,76,a);
        });
        for(let x=137;x<w-120;x+=54) {
          gleam(x,24,.5,b); gleam(x,-22,.43,b);
        }
        dot(45,45,44,bg); dot(-45,-45,44,bg);
        hero(45,45,-11,.97); hero(-45,-45,9,.97); glitter();
        break;
      }
      case "petals": {
        confetti(i => [fill(seed,i%2===1?a:b)],29,.88);
        fourCorners((x,y,t)=>put([fill(sprig,b)],x,y,t+134,1.84));
        cornerPair(-16,8); hero(-44,46,7,.77); hero(46,-45,-6,.74);
        break;
      }
      case "garland": {
        const count = Math.ceil(w/130), run=w/count;
        for(let i=0; i<count; i++) {
          put([line("M0 0Q60 60 120 0",b,3)],run*i,0,0,run/120);
          if (subject==="cake") {
            put([fill("M12 12 34 24 9 48Z",a),fill("M46 29 74 29 60 59Z",b),fill("M86 24 108 12 115 48Z",cream)],run*i,0,0,run/120);
          } else if (subject==="lantern") hero(run*(i+.5),50,0,.54);
          else for(let j=1;j<6;j++) dot(run*(i+j/6),run*j/6*(1-j/6),6,cream);
        }
        if(subject!=="lantern") hero(45,66,-5);
        hero(-50,-50,13,1.19); hero(44,-43,-15,.74);
        for(let y=126; y<h-110; y+=74) {
          dot(31,y,6,b); dot(-31,y,6,b);
          gleam(31,y+35,.52); gleam(-31,y+35,.52);
        }
        break;
      }
      case "breeze": {
        const loop=[line("M0 0C-27 120 81 112 53 81S-29 153 20 217Q46 255 25 306",b,4)];
        put(loop,15,47); put(loop,-15,-47,180);
        const clouds=[fill("M-37 0Q-53-23-25-22Q0-60 14-21Q29-27 35-15Q49-14 41 0Z",cream)];
        put(clouds,50,-49,0,.86); put(clouds,-52,58,0,1.23); put(clouds,w*.53,24,0,1.18);
        cornerPair(-22,19); break;
      }
      case "bubbles": {
        const bubble = [line(circle(0,0,18),cream,3),line("M-10-4Q-11-9-3-11",cream,3)];
        confetti(i => i%2 ? bubble : [fill(circle(0,0,i%3?8:13),i%3?a:b)],42,1);
        block(-48,47,.92); block(48,-47,.92);
        hero(-48,47,15,.74); hero(48,-47,-21,.72);
        cornerPair(); break;
      }
      case "tide": {
        const wave = [line("M-32 0A32 32 0 0 1 32 0M-25 0A25 25 0 0 1 25 0M-18 0A18 18 0 0 1 18 0",b,3),fill("M-11 0A11 11 0 0 1 11 0Z",b)];
        for(let x=0;x<=w+32;x+=64) {
          put(wave,x,-15); put(wave,x+32,-.1);
          put(wave,x,15,180); put(wave,x+32,0,180);
        }
        for(let y=116;y<h-79;y+=67) {
          put(wave,0,y,90); put(wave,w,y,-90);
          dot(45,y-29,4,a); dot(-45,y-29,4,a);
        }
        dot(49,51,46,bg); dot(-49,-51,46,bg);
        cornerPair(-16,11);
        break;
      }
      case "bean":
      case "bakery": {
        const bean=[fill("M0-27C-26-27-26 25 0 27C25 27 27-27 0-27",a),line("M-4-26C19-4-17 1 3 27",bg,3)];
        const wheat=[line("M0 29V-28",a,3),fill("M0 22Q-20 19-19 2Q-1 6 0 22M0 22Q20 19 19 2Q1 6 0 22M0 1Q-20-2-19-19Q-1-17 0 1M0 1Q20-2 19-19Q1-17 0 1M0-15Q-17-31 0-40Q17-31 0-15",a)];
        confetti(i => i%2 ? (subject==="cup"?bean:wheat) : [fill(spark,b)],48,.85);
        put(subject==="cup"?bean:wheat,-46,46,43,1.28);
        put(subject==="cup"?bean:wheat,46,-46,-28,1.28);
        cornerPair(-6,9,1.13); break;
      }
      case "sprinkles": {
        const hues = [a,b,contrast,cream];
        confetti(i=>[line("M-9 0H9",hues[i%4],7),line("M3 17H14",hues[(i+1)%4],6)],32,.99);
        hero(-43,46,18,.78); hero(47,-46,-3,.73); cornerPair(-14,12);break;
      }
      case "ticket": {
        const tooth = [fill(circle(0,0,13),ink)];
        for(let y=11;y<h+12;y+=31) {
          put(tooth,0,y); put(tooth,w,y);
          rect(26,y,2,16,b); rect(-26,y,2,16,b);
        }
        for(let x=132,i=0;x<w-115;x+=28,i++) {
          const width=i%3?14:8;
          put([line("M0 0V22",i%2?a:b,width)],x,13,30);
          put([line("M0 0V22",i%2?b:a,width)],x,-35,30);
        }
        const seal=[line(circle(0,0,29)+circle(0,0,35),b,2.5),fill(star,a)];
        put(seal,-66,57,19,.77); put(seal,68,-52,-14,.73);
        hero(69,53,-17,.96); hero(-70,-53,14,.99); break;
      }
      case "blueprint": {
        for(let x=0;x<w;x+=24) rect(x,0,1,h,b);
        for(let y=0;y<h;y+=24) rect(0,y,w,1,b);
        const axes = [line("M0 44H121M44 0V121M9 9H90V90H9Z"+circle(44,44,41),cream,1.6)];
        put(axes,0,0); put(axes,w,h,180);
        put(axes,w,0,90,.73); put(axes,0,h,-90,.73);
        hero(44,44,0,.88); hero(-44,-44,0,.88);break;
      }
      case "deco": {
        const fan=[line("M20 98V20H98M10 107V10H107M12 12 66 66M12 12 86 49M12 12 49 86",b,2.5),
          line("M20 107H50V82H82V50H107V20M11 100H42V75H75V42H100V11",a,2)];
        fourCorners((x,y,t)=>put(fan,x,y,t));
        for(let offset of [11,19]) {
          rect(107,offset,w-214,2,a); rect(107,-offset,w-214,2,a);
          rect(offset,107,2,h-214,a); rect(-offset,107,2,h-214,a);
        }
        for(let offset of [41,-41]) {
          put([fill("M0-43 11 0 0 43-11 0Z",a)],offset,h/2);
          dot(offset,h/2,4,bg);
        }
        hero(w/2,34,0,.72); break;
      }
      case "bands": {
        const stripe=[fill("M0 0H147L0 210Z",a),fill("M0 0H101L0 146Z",b),fill("M0 0H50L0 73Z",ink)];
        fourCorners((x,y,t)=>put(stripe,x,y,t));
        dot(45,45,43,bg); dot(-45,-45,43,bg);cornerPair(-20,25,.85);
        break;
      }
      case "bauhaus": {
        const block = [
          fill("M0 0H110A110 110 0 0 1 0 110Z",a),fill("M0 0H74V74H0Z",ink),fill("M0 0H74A74 74 0 0 1 0 74Z",b),
          fill("M0 110 68 176H0ZM0 176 68 242H0Z",b)];
        fourCorners((x,y,t)=>put(block,x,y,t));
        hero(45,-45,-11,.89); hero(-45,45,29,.89); break;
      }
      case "loops": {
        for(let i=1;i<9;i++) {
          ring(0,0,i*16,i%2?a:b,5);
          ring(w,h,i*16,i%2?b:a,5);
        }
        for(let i=0;i<4;i++) {
          ring(0,h*.55,19+i*13,b,4);
          ring(w,h*.45,19+i*13,a,4);
        }
        hero(-51,52,12,1.12); hero(51,-52,-12,1.12);
        break;
      }
      case "awning": {
        const cols = Math.ceil(w/47);
        for(let x=0;x<cols;x++) {
          put([fill("M0 0H46V37Q23 76 0 37Z",x%2?b:a)],x*w/cols,0,0,w/cols/46);
        }
        for(let i=1;i<4;i++) rect(0,-i*9,w,4,i%2?a:b);
        hero(47,-76,-10,1.08); hero(-47,-76,11,1.08);
        if (subject==="lantern") {
          put([line("M0 0V34",ink,3)],45,47); put([line("M0 0V34",ink,3)],-45,47);
          hero(45,112); hero(-45,112);
        } else { gleam(30,110,.95,a); gleam(-30,110,.95,a); }
        break;
      }
      case "circuit": {
        const tracks=[line("M15 0V141L47 173V253M0 24H119L151 56H194M0 41H97L123 67M28 0V127L63 162",b,3),
          fill(circle(47,253,7)+circle(194,56,7)+circle(123,67,7)+circle(63,162,7),a)];
        fourCorners((x,y,t)=>put(tracks,x,y,t));
        dot(49,49,45,bg); dot(-49,-49,45,bg); cornerPair(0,0,1.09); break;
      }
      case "film": {
        rect(0,0,32,h,ink); rect(-32,0,32,h,ink);
        for(let y=5;y<h;y+=28) {
          rect(8,y,16,16,cream); rect(-24,y,16,16,cream);
        }
        rect(95,17,w-190,3,a);rect(95,-18,w-190,3,a);
        hero(54,55,-13,1.1);hero(-54,-56,10,1.1);
        gleam(-59,50,.88,a); gleam(56,-58,.88,a);break;
      }
      case "orbit": {
        const path = "M-95 0C-95-38 95-38 95 0S-95 38-95 0Z";
        const system = [fill(circle(0,0,38),b),line(path,contrast,2.8),fill(circle(-74,19,7)+circle(61,-23,6),a)];
        put(system,-41,33,-25); put(system,39,-47,-24);
        glitter(); cornerPair(19,-25,1.13);break;
      }
      case "lace": {
        const scallop=[line(circle(0,0,23),contrast,2),fill(circle(0,0,16),a),fill(circle(0,0,7),bg)];
        for(let x=0;x<w+43;x+=47) { put(scallop,x,0); put(scallop,x,h); }
        for(let y=47;y<h-10;y+=47) { put(scallop,0,y); put(scallop,w,y); }
        dot(57,50,42,bg);dot(-57,-50,42,bg);
        hero(57,50,-17,1.11);hero(-57,-50,16,1.11);
        bloom(-56,52,.84,20,7,a,b); bloom(56,-52,.84,5,7,a,b);
        break;
      }
      case "fireworks": {
        for(const [x,y,size] of [[42,49,1],[-41,177,.76],[69,-85,.71],[-54,-56,1.2],[w*.7,14,.69]]) {
          for(let i=0;i<17;i++) {
            const hue=i%2?b:a, len=i%2?82:54;
            put([line("M0-22V-"+len,hue,3),fill(circle(0,-len-11,3),hue)],x,y,i*360/17,size);
          }
          gleam(x,y,size*.84);
        }
        glitter();break;
      }
      case "electric": {
        const zig = [line("M0 0 21 34 42 0 63 34 84 0 105 34 126 0",b,7)];
        fourCorners((x,y,t)=>put(zig,x,y,t));
        for(let y=114;y<h-100;y+=146) { put(zig,52,y,90,.9); put(zig,-52,y+126,-90,.9); }
        hero(51,53,-16); hero(-51,-53,14);
        put([fill(spark,a)],-55,63,0,.94);put([fill(spark,a)],56,-56,0,.94);
        break;
      }
      case "stars": {
        confetti(i=>[fill(i%3?spark:star,i%2?a:b)],56,.43);
        if(subject==="disco") {
          rect(43,0,3,60,b);rect(-54,0,3,87,b);hero(45,68);hero(-53,87,0,.73);
          gleam(-52,-51,1.24,a); gleam(52,-46,.83,b);
        } else {
          cornerPair(-6,8,1.12);
          cornerStars();
        }
        break;
      }
    }
  }

  return { looks, textures, paint };
})();
