(() => {
  const $ = (i) => document.getElementById(i);
  const cv = $("cv");
  const cvx = cv.getContext("2d", { alpha: false });
  const TAU = Math.PI * 2;
  const FONT = '"JetBrains Mono",Consolas,Menlo,monospace';
  const KEY = "ascii-wallpaper-v1";
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const canvas = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

  // Gives the same "random" number for the same input every time, which is what lets an animation repeat
  // exactly.
  const hash = (a, b = 0) => {
    let h = Math.imul(a + 1, 2654435761) ^ Math.imul(b + 7, 2246822519);
    h = Math.imul(h ^ h >>> 15, 739982445);
    h = Math.imul(h ^ h >>> 12, 695872825);
    return ((h ^ h >>> 15) >>> 0) / 4294967296;
  };

  /* Choices */
  // seq sets show light through colour; the others pick whichever character's shape fits each spot best.
  const SETS = {
    classic: { n: "Classic", c: " .:-=+*#%@" },
    fine: { n: "Fine", c: " .'`^\",:;Il!i><~+_-?][}{1)(|\\/tfjrxnuvczXYUJCLQ0OZmwqpdbkhao*#MW&8%B@$" },
    soft: { n: "Soft", c: " .,-~:;=!*#$@" },
    lines: { n: "Lines", c: " .-_/|\\()<>+xX#" },
    binary: { n: "Binary", seq: 1, c: "01" },
    kana: { n: "Katakana", seq: 1, c: "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789:=*+<>" },
    words: { n: "Your words", seq: 1 }
  };
  const PALS = [["Moonlight", "#070b18", "#7f95bd", "#f6e3b4"], ["Chalk", "#000000", "#8c8c8c", "#ffffff"],
    ["Terminal", "#04100a", "#1f8f4e", "#b6ffce"], ["Ember", "#140805", "#b5431f", "#ffd9a0"],
    ["Lagoon", "#031a20", "#1f8f98", "#d9fff4"], ["Rose", "#2a0a17", "#c2577d", "#ffe1e6"],
    ["Frost", "#0b1724", "#5f86ab", "#f4fbff"], ["Amber", "#0f0900", "#a86500", "#ffcf70"],
    ["Neon", "#0a0014", "#c2188f", "#4ff2ff"], ["Blueprint", "#1437b8", "#8fb0ff", "#ffffff"],
    ["Paper", "#f4f1ea", "#9a9284", "#16130f"], ["Sand", "#f2e3c6", "#b08a5a", "#3a2413"],
    ["Sunset", "#1c0a26", "#e8584f", "#ffd98a"], ["Forest", "#07140c", "#4f8a3d", "#e6f7c4"],
    ["Grape", "#110822", "#8557e0", "#efe4ff"], ["Mint", "#06201c", "#2aa88a", "#dcfff2"],
    ["Signal", "#150203", "#c4202a", "#ffdcd6"], ["Blossom", "#fff3f5", "#dd8aa6", "#4a1f33"]];
  // p names the strength slider and d is where it starts.
  const ANIMS = {
    still: { n: "Still", d: 0.6 },
    rain: { n: "Digital rain", p: "Picture showing through", d: 0.85 },
    snow: { n: "Snow", p: "Amount of snow", d: 0.5 },
    fire: { n: "Fire", p: "Height of the flames", d: 0.45 },
    waves: { n: "Waves", p: "Wave size", d: 0.5 },
    ripple: { n: "Ripples", p: "Ripple strength", d: 0.6 },
    twinkle: { n: "Twinkle", p: "Sparkle", d: 0.6 },
    sweep: { n: "Light sweep", p: "Beam strength", d: 0.8 },
    depth: { n: "3D sway", p: "Depth", d: 0.6 },
    decode: { n: "Decode", d: 0.6 },
    glitch: { n: "Glitch", p: "Amount of glitch", d: 0.5 },
    flow: { n: "Flowing text", d: 0.6 }
  };
  const look = (n, set, anim, pal, o, size = 1) => {
    const p = PALS.find((x) => x[0] === pal);
    return { n, size,
      s: { set, anim, bg: p[1], ink: p[2], hi: p[3], own: false, invert: false, contrast: 1.15, bright: 0,
          sharp: 0.6, glow: 0.3, speed: 1, power: ANIMS[anim].d, ...o } };
  };
  const LOOKS = [
    look("Digital rain", "kana", "rain", "Terminal", { glow: 0.5 }, 0.75),
    look("Moonlit", "fine", "twinkle", "Moonlight"),
    look("Snowfall", "soft", "snow", "Frost"),
    look("Campfire", "fine", "fire", "Ember", { glow: 0.5 }),
    look("Raindrops", "fine", "ripple", "Lagoon", { glow: 0.35 }),
    look("Living photo", "fine", "depth", "Chalk", { own: true, glow: 0.2, contrast: 1.05 }, 1.25),
    look("Underwater", "lines", "waves", "Mint"),
    look("Love letter", "words", "flow", "Rose"),
    look("Neon glitch", "classic", "glitch", "Neon", { glow: 0.5 }),
    look("Codebreaker", "binary", "decode", "Amber", { glow: 0.4 }, 0.85),
    look("Red alert", "kana", "rain", "Signal", { glow: 0.5 }, 0.75),
    look("Sunset", "soft", "sweep", "Sunset", { power: 0.6 }),
    look("Blueprint", "lines", "sweep", "Blueprint", { glow: 0, power: 0.5, contrast: 1.35 }),
    look("Newsprint", "fine", "still", "Paper", { glow: 0 }, 1.25),
    look("True colour", "fine", "still", "Chalk", { own: true, glow: 0.2, contrast: 1.05 }, 1.25)
  ];
  const SIZES = {
    phone: [["Most phones", 1440, 3200], ["Android, Full HD+", 1080, 2400],
      ["iPhone 15, 16 (6.1 in)", 1179, 2556], ["iPhone Pro (6.3 in)", 1206, 2622],
      ["iPhone 15, 16 Plus (6.7 in)", 1290, 2796], ["iPhone Pro Max (6.9 in)", 1320, 2868]],
    laptop: [["Full HD", 1920, 1080], ["Full HD, 16:10", 1920, 1200], ["2.5K, 16:10", 2560, 1600],
      ["QHD", 2560, 1440], ["4K", 3840, 2160]]
  };
  const DETAIL = { phone: 100, laptop: 210 };

  // This device's own screen, matched to a listed size when it is only a rounding error away.
  function screenSize() {
    const r = devicePixelRatio || 1;
    let w = Math.round(screen.width * r), h = Math.round(screen.height * r);
    // a phone held sideways is still a phone
    if (w > h * 1.7 && matchMedia("(pointer: coarse)").matches) [w, h] = [h, w];
    const kind = h > w ? "phone" : "laptop";
    const near = SIZES[kind].find((x) => Math.abs(x[1] - w) < 8 && Math.abs(x[2] - h) < 12);
    return { kind, w: near ? near[1] : w, h: near ? near[2] : h };
  }

  // The listed sizes, with this device's own screen first when it is not one of them.
  function sizes() {
    const me = screenSize(), list = SIZES[S.target];
    if (me.kind !== S.target || list.some((x) => x[1] === me.w && x[2] === me.h)) return list;
    return [["This screen", me.w, me.h], ...list];
  }

  function fresh() {
    const size = LOOKS[0].size, t = {
      phone: { w: 1440, h: 3200, cols: Math.round(DETAIL.phone * size), zoom: 1, cx: 0.5, cy: 0.5 },
      laptop: { w: 1920, h: 1080, cols: Math.round(DETAIL.laptop * size), zoom: 1, cx: 0.5, cy: 0.5 }
    };
    const me = screenSize(), short = Math.min(me.w, me.h), long = Math.max(me.w, me.h);
    if (short >= 700 && long / short > 1.2 && long / short < 2.5) Object.assign(t[me.kind], { w: me.w, h: me.h });
    return { target: "phone", text: "hello moon ", loop: 8, guides: true, quiet: 0.4, ...LOOKS[0].s, t };
  }

  let S = fresh();
  let photo = null;
  let adv = 0.6;
  const T = () => S.t[S.target];

  /* Sample picture, composed to fit each screen shape */
  const scenes = {};

  function scene(W, H) {
    const k = W + "x" + H;
    if (scenes[k]) return scenes[k];
    const c = document.createElement("canvas"), z = 1600 / Math.max(W, H), w = c.width = Math.round(W * z),
      h = c.height = Math.round(H * z), g = c.getContext("2d", { willReadFrequently: true });
    let seed = 7;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const tall = h > w, m = Math.min(w, h), hz = h * (tall ? 0.64 : 0.66), mx = w * (tall ? 0.5 : 0.68),
      my = h * (tall ? 0.43 : 0.33), R = m * (tall ? 0.2 : 0.19);
    const grad = (x, stops) => {
      stops.forEach(([o, s]) => x.addColorStop(o, s));
      return x;
    };
    g.fillStyle = grad(g.createLinearGradient(0, 0, 0, hz), [[0, "#04060d"], [1, "#2b3a5c"]]);
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 150; i++) {
      const b = rnd();
      g.fillStyle = `rgba(220,230,255,${0.35 + b * 0.6})`;
      g.beginPath();
      g.arc(rnd() * w, rnd() * hz * 0.92, m * (25e-4 + b * b * 5e-3), 0, 7);
      g.fill();
    }
    g.fillStyle = grad(g.createRadialGradient(mx, my, R * 0.9, mx, my, R * 3),
      [[0, "rgba(170,185,220,.5)"], [0.4, "rgba(110,130,180,.18)"], [1, "rgba(80,100,150,0)"]]);
    g.fillRect(0, 0, w, hz);
    g.save();
    g.beginPath();
    g.arc(mx, my, R, 0, 7);
    g.clip();
    g.fillStyle = grad(g.createRadialGradient(mx - R * 0.35, my - R * 0.35, R * 0.1, mx, my, R * 1.15),
      [[0, "#fffaf0"], [0.65, "#efe2c4"], [1, "#a99c86"]]);
    g.fillRect(mx - R, my - R, 2 * R, 2 * R);
    g.fillStyle = "rgba(120,110,100,.42)";
    for (const [x, y, r] of [[-0.35, -0.25, 0.27], [0.05, -0.42, 0.17], [0.3, -0.05, 0.24],
      [-0.12, 0.18, 0.15], [0.2, 0.48, 0.2], [-0.5, 0.32, 0.12]]) {
      g.beginPath();
      g.ellipse(mx + x * R, my + y * R, r * R, r * R * 0.85, 0.3, 0, 7);
      g.fill();
    }
    g.restore();
    g.fillStyle = grad(g.createLinearGradient(0, hz, 0, h), [[0, "#22304f"], [1, "#05080f"]]);
    g.fillRect(0, hz, w, h - hz);
    const deep = h - hz;
    for (let i = 0; i < 620; i++) {
      const d = Math.pow(rnd(), 1.5), y = hz + d * deep, near = i % 2, spread = R * (0.45 + d * 1.25);
      const x = near ? mx + (rnd() + rnd() - 1) * spread : rnd() * w,
        len = m * (0.012 + d * 0.075) * (near ? 1.3 : 1);
      g.fillStyle = near ? `rgba(250,234,196,${(0.75 - d * 0.5) * (0.5 + rnd() * 0.5)})`
        : `rgba(120,145,195,${0.12 + rnd() * 0.25})`;
      g.fillRect(x - len / 2, y, len, m * (3e-3 + d * 7e-3));
    }
    const bx = w * (tall ? 0.2 : 0.3), b = m * (tall ? 0.13 : 0.12);
    g.fillStyle = "#cfd8ea";
    g.beginPath();
    g.moveTo(bx, hz - b * 1.25);
    g.quadraticCurveTo(bx + b * 0.75, hz - b * 0.6, bx + b * 0.62, hz - b * 0.16);
    g.lineTo(bx, hz - b * 0.16);
    g.fill();
    g.fillStyle = "#94a3c4";
    g.beginPath();
    g.moveTo(bx - b * 0.06, hz - b * 1.05);
    g.lineTo(bx - b * 0.06, hz - b * 0.16);
    g.lineTo(bx - b * 0.5, hz - b * 0.16);
    g.fill();
    g.fillStyle = "#03050a";
    g.beginPath();
    g.moveTo(bx - b * 0.7, hz - b * 0.1);
    g.lineTo(bx + b * 0.8, hz - b * 0.1);
    g.quadraticCurveTo(bx + b * 0.6, hz + b * 0.14, bx, hz + b * 0.14);
    g.quadraticCurveTo(bx - b * 0.5, hz + b * 0.14, bx - b * 0.7, hz - b * 0.1);
    g.fill();
    return scenes[k] = c;
  }
  const source = () => photo || scene(T().w, T().h);
  const scaleOf = (t, s) => Math.max(t.w / s.width, t.h / s.height) * t.zoom;

  const PAST = 0.34;

  // How far the middle of the screen may go across the picture: least and most, sideways and up and down.
  function reach(t, s) {
    const k = scaleOf(t, s), hx = t.w / (2 * k * s.width), hy = t.h / (2 * k * s.height);
    // Up and down it may go a third of a screen past the edge, to get a face out from behind the clock.
    const more = Math.min(2 * hy * PAST, 0.5); // but never right off the screen
    return { x: [Math.min(hx, 1 - hx), Math.max(hx, 1 - hx)],
      y: [Math.min(hy, 1 - hy) - more, Math.max(hy, 1 - hy) + more], tight: [Math.min(hy, 1 - hy), Math.max(hy, 1 - hy)] };
  }

  function hold(t, s) {
    // keep the picture on screen while it moves
    const { x, y } = reach(t, s);
    t.cx = clamp(t.cx, ...x);
    t.cy = clamp(t.cy, ...y);
  }
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const lum = (a) => (0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]) / 255;

  function blur(a, w, h, rx, ry) {
    const b = new Float32Array(w * h), o = new Float32Array(w * h), fx = 1 / (2 * rx + 1),
      fy = 1 / (2 * ry + 1);
    for (let y = 0; y < h; y++) {
      const q = y * w;
      let s = 0;
      for (let x = -rx; x <= rx; x++) s += a[q + clamp(x, 0, w - 1)];
      for (let x = 0; x < w; x++) {
        b[q + x] = s * fx;
        s += a[q + Math.min(w - 1, x + rx + 1)] - a[q + Math.max(0, x - rx)];
      }
    }
    // all columns together, one row at a time, because reading memory in order is much faster
    const sum = new Float64Array(w);
    for (let y = -ry; y <= ry; y++) for (let x = 0, q = clamp(y, 0, h - 1) * w; x < w; x++) sum[x] += b[q + x];
    for (let y = 0; y < h; y++) {
      const q = y * w, on = Math.min(h - 1, y + ry + 1) * w, off = Math.max(0, y - ry) * w;
      for (let x = 0; x < w; x++) {
        o[q + x] = sum[x] * fy;
        sum[x] += b[on + x] - b[off + x];
      }
    }
    return o;
  }

  /* Colours taken from the picture, worked out in OKLCH, where equal steps look equal to the eye */

  // Red, green and blue to lightness and two colour directions.
  function eye(...c) {
    const [r, g, b] = c.map((v) => v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    const l = Math.cbrt(0.4122 * r + 0.5363 * g + 0.0515 * b), m = Math.cbrt(0.2119 * r + 0.6807 * g + 0.1074 * b),
      s = Math.cbrt(0.0883 * r + 0.2817 * g + 0.63 * b);
    return [0.2105 * l + 0.7936 * m - 0.0041 * s, 1.978 * l - 2.4286 * m + 0.4506 * s,
      0.0259 * l + 0.7828 * m - 0.8087 * s];
  }

  // Lightness, strength and hue to a hex colour, made weaker until a screen can show it.
  function hex(L, C, hue) {
    for (; ; C *= 0.9) {
      const a = C * Math.cos(hue), b = C * Math.sin(hue), l = (L + 0.3963 * a + 0.2158 * b) ** 3,
        m = (L - 0.1056 * a - 0.0639 * b) ** 3, s = (L - 0.0895 * a - 1.2915 * b) ** 3;
      const rgb = [4.0767 * l - 3.3077 * m + 0.231 * s, -1.2684 * l + 2.6098 * m - 0.3413 * s,
        -0.0042 * l - 0.7034 * m + 1.7076 * s];
      if (C > 4e-3 && rgb.some((v) => v < -2e-3 || v > 1.002)) continue;
      return "#" + rgb.map((v) => {
        v = clamp(v, 0, 1);
        return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)).toString(16)
          .padStart(2, "0");
      }).join("");
    }
  }

  // A dark background, the picture's main colour, and a light accent, from the part of the picture in view.
  function matched() {
    const t = T(), src = source(), k = scaleOf(t, src), D = 56, g = canvas(D, D).getContext("2d");
    g.setTransform(D / t.w, 0, 0, D / t.h, 0, 0);
    g.drawImage(sized(src, k * D / Math.min(t.w, t.h)), t.w / 2 - t.cx * src.width * k,
      t.h / 2 - t.cy * src.height * k, src.width * k, src.height * k);
    const d = g.getImageData(0, 0, D, D).data, dots = [];
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) dots.push(eye(d[i], d[i + 1], d[i + 2]));
    if (!dots.length) return {};
    dots.sort((p, q) => p[0] - q[0]);
    const force = (p) => Math.hypot(p[1], p[2]), hueOf = (p) => (Math.atan2(p[2], p[1]) + TAU) % TAU;
    const average = (from, to) => {
      const some = dots.slice(from * dots.length | 0, Math.ceil(to * dots.length));
      return [0, 1, 2].map((i) => some.reduce((a, p) => a + p[i], 0) / some.length);
    };
    const bins = Array(36).fill(0);
    for (const p of dots) if (force(p) > 0.02) bins[hueOf(p) / TAU * 36 | 0] += force(p);
    const smooth = bins.map((v, i) => v + 0.6 * (bins[(i + 1) % 36] + bins[(i + 35) % 36]));
    const main = smooth.indexOf(Math.max(...smooth));
    let other = -1;
    smooth.forEach((v, i) => {
      const gap = Math.min(Math.abs(i - main), 36 - Math.abs(i - main));
      if (gap > 5 && v > smooth[main] * 0.3 && (other < 0 || v > smooth[other])) other = i;
    });
    const vivid = dots.map(force).sort((a, b) => a - b)[dots.length * 0.9 | 0], grey = vivid < 0.025;
    const low = average(0, 0.3), high = average(0.92, 1), hue = (main + 0.5) / 36 * TAU;
    return {
      bg: hex(0.15, Math.min(force(low), 0.045), force(low) > 0.01 ? hueOf(low) : hue),
      ink: hex(0.64, grey ? vivid : clamp(vivid * 1.35, 0.09, 0.19), hue),
      hi: hex(0.92, grey ? force(high) : clamp(force(high) * 1.2, 0.055, 0.11),
        other >= 0 ? (other + 0.5) / 36 * TAU : force(high) > 0.02 ? hueOf(high) : hue)
    };
  }

  /* Characters, drawn once at the exact cell size. V holds how much ink each one has in a 2 by 3 grid. */
  const atlases = new Map();
  const cut = window.Intl?.Segmenter && new Intl.Segmenter(void 0, { granularity: "grapheme" });
  const letters = (t) => {
    if (!t.trim()) t = "hello ";
    if (t.length > 3 && !/\s$/.test(t)) t += " ";
    return cut ? [...cut.segment(t)].map((x) => x.segment) : [...t];
  };

  function atlas(chars, cw, ch, fs, kana) {
    const key = [kana, cw, ch, chars.join("")].join("|");
    let at = atlases.get(key);
    if (at) {
      atlases.delete(key);
      atlases.set(key, at);
      return at;
    }
    const own = [...new Set(chars)].filter((c) => c.trim()).slice(0, 240), list = [" ", ...own],
      cnt = own.length;
    const x = [...".+*"].map((c) => {
      const i = list.indexOf(c);
      return i < 0 ? list.push(c) - 1 : i;
    }), len = list.length;
    const c = canvas(cw * 16, ch * Math.ceil(len / 16)),
      g = c.getContext("2d", { willReadFrequently: true });
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.font = `700 ${fs}px ${kana ? '"M PLUS 1 Code",' : ""}${FONT}`;
    list.forEach((t, i) => {
      // katakana is mirrored, as in the film
      const w = g.measureText(t).width || 1, z = kana && i <= cnt ? -0.96 * cw / w : Math.min(1, cw / w),
        X = i % 16 * cw, Y = (i >> 4) * ch;
      g.save();
      g.beginPath();
      g.rect(X, Y, cw, ch);
      g.clip();
      g.translate(X + cw / 2, Y + ch / 2);
      g.scale(z, 1);
      g.fillText(t, 0, 0);
      g.restore();
    });
    const d = g.getImageData(0, 0, c.width, c.height).data, bits = new Uint8Array(cw * ch * len),
      V = new Float32Array(len * 6), m = new Float32Array(len);
    let top = 0;
    for (let i = 0; i < len; i++) {
      for (let y = 0; y < ch; y++) for (let X = 0; X < cw; X++) {
        const a = d[(((i >> 4) * ch + y) * c.width + i % 16 * cw + X) * 4 + 3];
        bits[(i * ch + y) * cw + X] = a;
        V[i * 6 + (y * 3 / ch | 0) * 2 + (X * 2 / cw | 0)] += a / (255 * cw * ch / 6);
      }
      for (let j = 0; j < 6; j++) m[i] += V[i * 6 + j] / 6;
      if (i <= cnt) top = Math.max(top, m[i]);
    }
    top = top || 1;
    for (let i = 0; i < V.length; i++) V[i] /= top;
    for (let i = 0; i < len; i++) m[i] = Math.min(1, m[i] / top);
    at = { list, cnt, x, cw, ch, bits, V, m, w: new Float32Array(6),
      lut: new Uint8Array(32 * 15625).fill(255), gen: 0, tex: null };
    atlases.set(key, at);
    if (atlases.size > 16) {
      const [k, o] = atlases.entries().next().value;
      atlases.delete(k);
      if (o.gen === gen && gl) gl.deleteTexture(o.tex);
      o.gen = 0;
    }
    return at;
  }

  function best(at, k) {
    // k packs an overall tone and six lighter-or-darker steps; the answer is remembered
    const w = [];
    let q = k;
    for (let j = 5; j >= 0; j--) {
      w[j] = q % 5 - 2;
      q = q / 5 | 0;
    }
    const m = q / 31;
    let b = 0, e = 1e9;
    // in flat areas brightness matters most, at edges shape does
    const edgy = Math.min(1, 0.12 + 0.16 * w.reduce((a, v) => a + Math.abs(v), 0));
    for (let g = 0; g <= at.cnt; g++) {
      let s = 0;
      for (let j = 0; j < 6; j++) s += (at.V[g * 6 + j] - at.m[g] - w[j] / 6) ** 2;
      s = s * edgy + 14 * (at.m[g] - m) ** 2;
      if (s < e) {
        e = s;
        b = g;
      }
    }
    return at.lut[k] = b;
  }

  function shape(B, u, v, i, gain) {
    // the character that fits the six tones starting at sample u,v
    const { tone, gw, gh, at } = B, w = at.w;
    u = u < 0 ? 0 : u > gw - 2 ? gw - 2 : u;
    v = v < 0 ? 0 : v > gh - 3 ? gh - 3 : v;
    let o = v * gw + u, m = 0;
    for (let j = 0; j < 6; j += 2, o += gw) m += (w[j] = tone[o] * gain) + (w[j + 1] = tone[o + 1] * gain);
    // a little grain stops flat areas turning into stripes
    m /= 6;
    const q = m + (B.R[i] - 0.5) * B.grain * Math.min(1, m * 7);
    let k = q <= 0 ? 0 : q >= 1 ? 31 : q * 31 + 0.5 | 0;
    for (let j = 0; j < 6; j++) {
      const z = (w[j] - m) * B.edge + 2.5 | 0;
      k = k * 5 + (z < 0 ? 0 : z > 4 ? 4 : z);
    }
    const g = at.lut[k];
    return g === 255 ? best(at, k) : g;
  }
  const halves = new WeakMap();

  function sized(src, k) {
    // smaller copies of a picture, so that moving it around stays quick; k is samples per picture pixel
    let a = halves.get(src), i = 0;
    if (!a) halves.set(src, a = [src]);
    for (; k < 0.5 && a[i].width > 64 && a[i].height > 64; i++, k *= 2) if (!a[i + 1]) {
      const p = a[i], c = a[i + 1] = canvas(p.width + 1 >> 1, p.height + 1 >> 1),
        g = c.getContext("2d", { willReadFrequently: true });
      g.imageSmoothingQuality = "high";
      g.drawImage(p, 0, 0, c.width, c.height);
    }
    return a[i];
  }

  /* Step 1: read the picture. Everything here stays the same from frame to frame. */
  const small = canvas(1, 1);
  const sg = small.getContext("2d", { willReadFrequently: true });

  function prepare(s, t, src) {
    // cw and ch: one character cell. n, rows and N: how many there are. ox and oy: what hangs over the edges.
    const W = t.w, H = t.h, cw = Math.max(4, Math.round(W / t.cols)), fs = cw / adv, ch = Math.round(fs * 1.06);
    const n = Math.ceil(W / cw), rows = Math.ceil(H / ch), N = n * rows;
    const ox = n * cw - W >> 1, oy = rows * ch - H >> 1;
    // seq: characters come in a fixed or random order and show tone by colour, instead of by their shape
    const set = SETS[s.set], words = s.set === "words";
    const seq = !!set.seq || s.anim === "rain" || s.anim === "flow";
    const say = words && letters(s.text);
    const at = atlas(words ? say : [...set.c], cw, ch, fs, s.set === "kana");
    // the picture is read at 2 by 3 samples a cell
    const gw = n * 2, gh = rows * 3, len = gw * gh, k = scaleOf(t, src);
    small.width = gw;
    small.height = gh;
    sg.setTransform(2 / cw, 0, 0, 3 / ch, ox * 2 / cw, oy * 3 / ch);
    sg.drawImage(sized(src, Math.min(k * 2 / cw, k * 3 / ch)), W / 2 - t.cx * src.width * k,
      H / 2 - t.cy * src.height * k, src.width * k, src.height * k);
    // L: lightness, A: opacity, tone: the finished samples, M: the average of each cell, E: its own colour
    const d = sg.getImageData(0, 0, gw, gh).data, L = new Float32Array(len), A = new Float32Array(len);
    const tone = new Float32Array(len), M = new Float32Array(N), E = s.own ? new Float32Array(N * 3) : null;
    const hist = new Uint32Array(256);
    const bg = rgb(s.bg), ink = rgb(s.ink), hi = rgb(s.hi);
    const dark = lum(bg) < Math.max(lum(ink), lum(hi)), most = dark ? Math.max : Math.min;
    let seen = 0, lo = 0, up = 255, sum = 0, all = 0;
    for (let j = 0, i = 0; j < len; j++, i += 4) {
      // with the picture's own colours a vivid blue counts as bright, so it does not turn black
      const l = (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
      L[j] = s.own ? l * 0.3 + most(d[i], d[i + 1], d[i + 2]) / 255 * 0.7 : l;
      A[j] = d[i + 3] / 255;
      if (A[j] > 0.5) {
        hist[L[j] * 255 | 0]++;
        seen++;
      }
    }
    for (let c = 0; lo < 255 && (c += hist[lo]) < seen * 0.015; ) lo++;
    for (let c = 0; up > 0 && (c += hist[up]) < seen * 0.015; ) up--;
    lo /= 255;
    const span = Math.max(up / 255 - lo, 0.15), rx = Math.max(4, gw / 40 | 0), ry = Math.round(rx * 0.85);
    const near = s.sharp ? blur(L.map((v, j) => v * A[j]), gw, gh, rx, ry) : null;
    const has = near && blur(A, gw, gh, rx, ry);
    for (let j = 0; j < len; j++) {
      let v = L[j];
      if (near) v += (v - near[j] / Math.max(has[j], 1e-3)) * s.sharp * 1.6;
      v = clamp((v - lo) / span, 0, 1);
      if (s.invert === dark) v = 1 - v;
      tone[j] = v;
      sum += v * A[j];
      all += A[j];
    }
    // very bright photos are toned down so they do not become a wall of characters
    const calm = clamp(Math.log(s.own ? 0.62 : 0.42) / Math.log(clamp(sum / (all || 1), 0.01, 0.98)), 1, 2.2);
    // Where the picture was moved past the edge of the screen, its own edge fades out instead of ending in a line.
    const top = H / 2 - t.cy * src.height * k, end = top + src.height * k, full = end - top > H - 1;
    const melt = (y) => {
      const at = (y + 0.5) * ch / 3 - oy; // in pixels of the screen
      const v = clamp(!full ? 1 : top > 1 ? (at - top) / (H * 0.16) : end < H - 1 ? (end - at) / (H * 0.16) : 1, 0, 1);
      return v * v * (3 - 2 * v);
    };
    for (let y = 0, j = 0; y < gh; y++) {
      const f = melt(y);
      for (let x = 0; x < gw; x++, j++) {
        tone[j] = clamp(
          (Math.pow(tone[j], calm) - 0.5) * s.contrast + 0.5 + (dark ? s.bright : -s.bright), 0, 1
        ) * A[j] * f;
      }
    }
    for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < n; x++, i++) {
      let m = 0, r = 0, g = 0, b = 0, a = 0;
      for (let v = 0; v < 3; v++) for (let u = 0; u < 2; u++) {
        const j = (y * 3 + v) * gw + x * 2 + u;
        m += tone[j];
        if (E) {
          const o = j * 4, z = d[o + 3];
          r += d[o] * z;
          g += d[o + 1] * z;
          b += d[o + 2] * z;
          a += z;
        }
      }
      M[i] = m / 6;
      if (E) {
        a = a || 1;
        const q = Math.max(r, g, b) / a;
        const f = (dark ? 255 / Math.max(q, 24) : Math.min(1, 170 / Math.max(q, 1))) / a;
        E[i * 3] = r * f;
        E[i * 3 + 1] = g * f;
        E[i * 3 + 2] = b * f;
      }
    }
    // SH: the colour for each of 256 strengths
    const SH = new Uint8Array(768);
    for (let i = 0; i < 256; i++) {
      const c = i / 255;
      SH.set(seq
        ? c < 0.5 ? mix(bg, ink, 0.06 + c * 1.88) : mix(ink, hi, c * 2 - 1)
        : mix(ink, hi, Math.pow(c, 1.2)), i * 3);
    }
    const txt = words ? say.map((c) => Math.max(0, at.list.indexOf(c)))
      : Array.from({ length: 97 }, (_, i) => 1 + (hash(i, 9) * at.cnt | 0));
    const rtl = words && /[\u0590-\u08ff]/.test(s.text);
    const starts = words ? say.flatMap((c, i) => c.trim() && !say[(i || say.length) - 1].trim() ? [i] : []) : [];
    // R and Q: two random numbers a cell. G: its resting character.
    const R = new Float32Array(N), Q = new Float32Array(N), G = new Uint8Array(N);
    for (let i = 0; i < N; i++) {
      R[i] = hash(i, 1);
      Q[i] = hash(i, 2);
    }
    // On a phone, characters fade a little where the clock sits, so the time stays easy to read.
    const fade = s.quiet && H > W ? new Float32Array(N) : null;
    if (fade) for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < n; x++, i++) {
      const d = Math.hypot((x / n - 0.5) / 0.46, (y / rows - 0.155) / 0.125), v = clamp((1.45 - d) / 0.9, 0, 1);
      fade[i] = s.quiet * v * v * (3 - 2 * v);
    }
    // For the 3D sway, brighter areas count as nearer. Blurring twice keeps the slopes smooth.
    let Z = null;
    if (s.anim === "depth") {
      const r = Math.max(2, n / 16 | 0), q = Math.max(1, Math.round(r * cw / ch));
      Z = blur(blur(M, n, rows, r, q), n, rows, r, q);
      let a = 1, b = 0;
      for (const v of Z) {
        a = Math.min(a, v);
        b = Math.max(b, v);
      }
      for (let i = 0; i < N; i++) Z[i] = (Z[i] - a) / Math.max(b - a, 0.05);
    }
    // px holds the finished frame, four numbers a cell: red, green, blue, character. lt is the light around it.
    const B = {
      s, W, H, cw, ch, fs, n, rows, N, ox, oy, gw, gh, tone, M, E, R, Q, G, SH, at, seq, words,
      txt, starts, rtl, bg, dark, fade, Z,
      hot: mix(hi, dark ? [255, 255, 255] : [0, 0, 0], 0.55),
      grain: at.cnt < 20 ? 0.14 : 0.08,
      edge: 6 * (1 + s.sharp),
      px: new Uint8Array(N * 4),
      lt: s.glow && dark ? new Uint8Array(N * 4) : null
    };
    for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < n; x++, i++) {
      G[i] = words ? txt[(y * n + (rtl ? n - 1 - x : x)) % txt.length]
        : seq ? 1 + (hash(i, 5) * at.cnt | 0)
        : shape(B, x * 2, y * 3, i, 1);
    }
    return B;
  }

  /* Step 2: work out every cell at one moment. p runs from 0 to 1 through the loop. */
  function frame(B, p) {
    const { n, rows, N, M, E, R, Q, G, SH, at, px, bg, hot, seq, txt, fade, s } = B;
    const pw = s.power, D = s.loop, sp = s.speed, cnt = at.cnt, base = seq ? 0.08 : 0.45;
    p %= 1;
    // whole turns per loop, so the end meets the start
    const turns = (sec) => Math.max(1, Math.round(D * sp / sec));
    const any = (i, k) => 1 + (hash(i, k) * cnt | 0);
    const each = (f) => {
      for (let y = 0, i = 0; y < rows; y++) for (let x = 0; x < n; x++, i++) f(i, x, y);
    };
    const put = (i, g, c, h, j) => {
      // cell, character, strength, shine (or fade below 0), cell to take colour from
      const o = i * 4;
      let r = bg[0], e = bg[1], b = bg[2];
      if (!g || c < 0.015) g = 0;
      else {
        if (c > 1) c = 1;
        if (E) {
          const f = base + (1 - base) * c;
          j *= 3;
          r += (E[j] - r) * f;
          e += (E[j + 1] - e) * f;
          b += (E[j + 2] - b) * f;
        } else {
          const k = (c * 255 | 0) * 3;
          r = SH[k];
          e = SH[k + 1];
          b = SH[k + 2];
        }
        if (h > 0) {
          r += (hot[0] - r) * h;
          e += (hot[1] - e) * h;
          b += (hot[2] - b) * h;
        } else if (h < 0) {
          r -= (bg[0] - r) * h;
          e -= (bg[1] - e) * h;
          b -= (bg[2] - b) * h;
        }
        if (fade && fade[i]) {
          r += (bg[0] - r) * fade[i];
          e += (bg[1] - e) * fade[i];
          b += (bg[2] - b) * fade[i];
        }
      }
      px[o] = r;
      px[o + 1] = e;
      px[o + 2] = b;
      px[o + 3] = g;
    };
    // A stream falling v rows a second repeats every P rows, with P chosen to fit the loop a whole number of times.
    const fall = (v, gap) => {
      const far = v * D;
      return [far, far / Math.max(1, Math.round(far / gap))];
    };
    // The character whose overall weight is closest to v, for things that are not in the picture.
    const plain = (i, v) => {
      const k = (clamp(v + (R[i] - 0.5) * B.grain, 0, 1) * 31 + 0.5 | 0) * 15625 + 7812;
      return at.lut[k] === 255 ? best(at, k) : at.lut[k];
    };
    switch (s.anim) {
      case "rain":
        for (let x = 0; x < n; x++) {
          const [far, P] = fall(rows / (2.6 + 4 * hash(x, 2)) * sp, rows * (0.7 + 0.7 * hash(x, 1))),
            head = hash(x, 3) * P + p * far, len = Math.min(rows * (0.35 + 0.5 * hash(x, 4)), P * 0.92),
            st = hash(x, 6) * txt.length | 0;
          for (let y = 0; y < rows; y++) {
            const i = y * n + x, d = ((head - y) % P + P) % P, m = M[i],
              see = 1 - pw + pw * (0.06 + 1.5 * m * Math.sqrt(m)), f = 1 + (Q[i] * Q[i] * D * 1.5 | 0);
            put(i, B.words ? txt[(st + y) % txt.length] : any(i, (p * f + R[i] | 0) % f),
              Math.max(d < len ? Math.pow(1 - d / len, 1.15) * see : 0, pw * Math.pow(m, 1.4) * 0.85),
              Math.min(1, d < 1 ? 0.9 * see : d < 2.2 ? 0.3 * see : 0), i);
          }
        }
        break;
      case "snow":
        each((i) => put(i, G[i], M[i], -0.15, i));
        for (let f = 0, F = Math.round(n * 3.2 * pw); f < F; f++) {
          const z = hash(f, 1), [far, P] = fall(rows / (9 - 5.5 * z) * sp, rows * 1.02),
            x = Math.floor(hash(f, 3) * n + Math.sin(TAU * (p * turns(6) + hash(f, 4))) * (1 + z * 2.5));
          if (x < 0 || x >= n) continue;
          for (let y = (hash(f, 2) * P + p * far) % P; y < rows; y += P) {
            const i = (y | 0) * n + x;
            put(i, at.x[z > 0.7 ? 2 : z > 0.35 ? 1 : 0], 0.5 + 0.5 * z, 0.45 + 0.55 * z, i);
          }
        }
        break;
      case "fire":
        {
          // Three sheets of soft noise climb at their own speeds. In one loop each climbs a whole number of its
          // own repeats, so the last moment matches the first.
          const tall = 0.18 + 0.75 * pw, tick = p * Math.round(D * 8) | 0;
          const sheets = [[1, 0.5, 0.42], [2.1, 0.32, 0.6], [4.4, 0.18, 0.85]].map(([f, part, v], k) => {
            const wide = Math.max(1.5, n / 8 / f), high = Math.max(1.5, wide * 1.7 * B.cw / B.ch);
            return { k, part, wide, high, P: Math.max(1, Math.round(D * sp * v * rows / high)), line: [], left: 0 };
          });
          for (let y = 0; y < rows; y++) {
            const up = (rows - y) / rows / tall, lean = Math.sin(TAU * (p * turns(3) + y / rows * 1.3)) * n * 0.02 * up;
            for (const l of sheets) {
              const Y = y / l.high + p * l.P, b = Math.floor(Y), u = Y - b, v = u * u * (3 - 2 * u);
              const top = b % l.P + l.k * 53, low = (b + 1) % l.P + l.k * 53;
              l.left = Math.floor(lean / l.wide);
              for (let a = 0; a < n / l.wide + 2; a++) {
                const c = l.left + a + l.k * 97 + 40;
                l.line[a] = l.part * (hash(c, top) * (1 - v) + hash(c, low) * v);
              }
            }
            for (let x = 0; x < n; x++) {
              const i = y * n + x;
              let h = 0;
              for (const l of sheets) {
                const X = (x + lean) / l.wide - l.left, a = X | 0, u = X - a;
                h += l.line[a] + (l.line[a + 1] - l.line[a]) * u * u * (3 - 2 * u);
              }
              const flame = clamp(h * 2.5 - 0.5 - up * 0.95, 0, 1), m = M[i] * (0.62 + 0.75 * h * Math.exp(-up * 0.7));
              if (flame > m) put(i, seq ? any(i, tick) : plain(i, flame), flame, clamp(flame * 1.5 - 0.8, 0, 0.75), i);
              else put(i, seq ? G[i] : shape(B, x * 2, y * 3, i, m / (M[i] || 1)), m, 0, i);
            }
          }
        }
        break;
      case "waves":
        {
          const A = pw * Math.max(1.5, n * 0.03), a = turns(4), b = turns(2.7), c = turns(5), dx = [],
            dy = [], li = [];
          for (let y = 0; y < rows; y++) {
            const u = y / rows;
            dx[y] = A * (Math.sin(TAU * (u * 2.6 + p * a)) + 0.45 * Math.sin(TAU * (u * 6.1 - p * b)));
            li[y] = 1 + pw * 0.3 * Math.sin(TAU * (u * 2.6 + p * a + 0.25));
          }
          for (let x = 0; x < n; x++) dy[x] = A * 0.4 * Math.sin(TAU * (x / n * 1.7 + p * c));
          each((i, x, y) => {
            const X = x + dx[y], Y = y + dy[x],
              j = clamp(Math.round(Y), 0, rows - 1) * n + clamp(Math.round(X), 0, n - 1);
            put(i, seq ? G[i] : shape(B, Math.round(X * 2), Math.round(Y * 3), i, li[y]), M[j] * li[y], 0,
              j);
          });
        }
        break;
      case "ripple":
        {
          // Drops land at set moments, and every ring has faded before its moment in the loop comes round again.
          const size = Math.min(B.W, B.H), drops = Math.max(2, Math.round(D * sp * 0.95)), life = Math.min(D * 0.95, 3.6),
            band = size * 0.06, lift = new Float32Array(N), dx = new Float32Array(N), dy = new Float32Array(N);
          for (let k = 0; k < drops; k++) {
            const age = ((p - (k + 0.7 * hash(k, 23)) / drops) % 1 + 1) % 1 * D;
            if (age > life) continue;
            const X = (0.1 + 0.8 * hash(k, 21)) * B.W, Y = (0.08 + 0.84 * hash(k, 22)) * B.H, far = age * size * 0.27,
              force = pw * Math.pow(1 - age / life, 1.2) * Math.min(1, age * 5);
            const outer = far + 2.6 * band, inner = far - 3.4 * band;
            for (let y = 0; y < rows; y++) {
              const b = (y + 0.5) * B.ch - Y, reach = Math.sqrt(Math.max(0, outer * outer - b * b));
              const to = Math.min(n, Math.ceil((X + reach) / B.cw));
              if (reach) for (let x = Math.max(0, Math.floor((X - reach) / B.cw)); x < to; x++) {
                const a = (x + 0.5) * B.cw - X, r = Math.sqrt(a * a + b * b) || 1;
                if (r < inner) continue;
                const q = (r - far) / band, w = Math.sin(q * 2.7) * Math.exp(-q * q * 0.42) * force, i = y * n + x;
                dx[i] += a / r * w;
                dy[i] += b / r * w;
                lift[i] += w;
              }
            }
          }
          each((i, x, y) => {
            const w = lift[i], X = x + dx[i] * band * 0.8 / B.cw, Y = y + dy[i] * band * 0.8 / B.ch, li = 1 + 1.3 * w,
              j = clamp(Math.round(Y), 0, rows - 1) * n + clamp(Math.round(X), 0, n - 1), m = M[j] * li, ring = w * 0.55;
            if (ring > m) put(i, seq ? G[i] : plain(i, ring), ring, 0, i);
            else put(i, seq ? G[i] : shape(B, Math.round(X * 2), Math.round(Y * 3), i, li), m,
              Math.max(0, w) * 0.6 * Math.min(1, m * 2), j);
          });
        }
        break;
      case "depth":
        {
          // Near parts swing further than far ones, like looking around an object by moving your head.
          const a = p * turns(5), side = Math.sin(TAU * a) * pw * n * 0.12, up = Math.cos(TAU * a) * pw * rows * 0.03,
            edge = Math.max(3, n * 0.06);
          each((i, x, y) => {
            const z = (B.Z[i] - 0.4) * Math.min(1, (Math.min(x, n - 1 - x) + 1) / edge, (Math.min(y, rows - 1 - y) + 1) / edge),
              X = x + side * z, Y = y + up * z, li = 1 + 0.1 * pw * Math.sin(TAU * (a + 0.12)) * z,
              j = clamp(Math.round(Y), 0, rows - 1) * n + clamp(Math.round(X), 0, n - 1);
            put(i, seq ? G[i] : shape(B, Math.round(X * 2), Math.round(Y * 3), i, li), M[j] * li, 0, j);
          });
        }
        break;
      case "twinkle":
        each((i, x, y) => {
          const w = Math.sin(TAU * (p * turns(1.6 + 4 * Q[i]) + R[i]));
          if (Q[i] > 1 - 0.018 * pw && w > 0.1) {
            put(i, at.x[w > 0.75 ? 2 : w > 0.45 ? 1 : 0], w, w * w, i);
            return;
          }
          const k = 1 + w * pw * (Q[i] < 0.22 ? 0.75 : 0.1);
          put(i, seq ? G[i] : shape(B, x * 2, y * 3, i, k), M[i] * k, 0, i);
        });
        break;
      case "sweep":
        {
          const at0 = p * turns(4) % 1 * 2 - 0.2;
          each((i, x, y) => {
            const e = at0 - (y / rows * 0.8 + x / n * 0.2), b = e > 0 ? Math.exp(-e * 7) : Math.exp(e * 60);
            const k = 1 - 0.6 * pw + 1.3 * pw * b;
            put(i, seq ? G[i] : shape(B, x * 2, y * 3, i, k), M[i] * k,
              b * pw * 0.7 * Math.min(1, M[i] * 1.6) - (1 - b) * pw * 0.35, i);
          });
        }
        break;
      case "decode":
        {
          const k = turns(8), q = p * k % 1, tick = p * D * 15 | 0;
          each((i, x, y) => {
            const on = 0.03 + 0.42 * (0.5 * R[i] + 0.5 * y / rows), off = 0.8 + 0.18 * Q[i];
            if (q < on || q > off) put(i, any(i, tick), 0.2 + 0.6 * M[i], -0.5, i);
            else {
              const z = Math.exp((on - q) * D / k * 5);
              put(i, G[i], M[i] + z * 0.3, z * 0.8, i);
            }
          });
        }
        break;
      case "glitch":
        {
          const tick = p * Math.round(D * 12 * Math.sqrt(sp)) | 0;
          const on = hash(tick >> 1, 3) < 0.15 + 0.6 * pw, tall = 2 + rows / 45;
          for (let y = 0; y < rows; y++) {
            const b = y / tall | 0;
            const off = on && hash(b, tick + 50) < 0.15 + 0.3 * pw
              ? Math.round((hash(b, tick + 90) - 0.5) * n * 0.35) : 0;
            const static_ = on && hash(b, tick + 140) < 0.05 * pw + 0.01, tint = off && hash(b, tick + 7);
            for (let x = 0; x < n; x++) {
              const i = y * n + x, j = y * n + ((x + off) % n + n) % n;
              if (static_) put(i, any(i, tick), R[i] * 0.8, 0, i);
              else put(i, seq ? G[i] : G[j], M[j], 0, j);
              if (tint) {
                const o = i * 4;
                if (tint < 0.5) px[o] *= 0.25;
                else {
                  px[o + 1] *= 0.35;
                  px[o + 2] *= 0.6;
                }
              }
            }
          }
        }
        break;
      case "flow":
        for (let y = 0; y < rows; y++) {
          // each row moves by whole repeats of its words in one loop; long texts give each row a few words of its own
          const go = (3 + 5 * hash(y, 6)) * sp * D, L = txt.length;
          let st = hash(y, 7) * L | 0, per = L * Math.max(1, Math.round(go / L));
          if (L > 14 * D) {
            per = Math.max(1, Math.round(go));
            if (B.starts.length > 1) {
              const a = B.starts, k = hash(y, 7) * a.length | 0;
              st = a[k];
              let e = k;
              do {
                e++;
                per = a[e % a.length] - st + (e / a.length | 0) * L;
              } while (per < go * 0.8);
            }
          }
          const sh = (p * per + hash(y, 8) | 0) * (y % 2 ? 1 : -1);
          for (let x = 0; x < n; x++) {
            const X = B.rtl ? n - 1 - x : x, i = y * n + x;
            put(i, txt[(st + ((X - sh) % per + per) % per) % L], M[i], 0, i);
          }
        }
        break;
      default:
        for (let i = 0; i < N; i++) put(i, G[i], M[i], 0, i);
    }
    if (B.lt) for (let c = 0; c < 3; c++) {
      // light spilling out of bright characters
      let l = new Float32Array(N);
      for (let i = 0; i < N; i++) l[i] = px[i * 4 + c] * at.m[px[i * 4 + 3]];
      l = blur(blur(l, n, rows, 2, 1), n, rows, 3, 2);
      for (let i = 0; i < N; i++) B.lt[i * 4 + c] = l[i];
    }
  }

  /* Step 3: draw it. The graphics chip does this at any size; without one, plain canvas text does. */
  const glc = document.createElement("canvas");
  const flat = document.createElement("canvas");
  let gl = null;
  let U;
  let gen = 0;
  let LIM = 0;
  let had = false; // whether this device has a graphics chip to wait for
  const VS = `#version 300 es
void main(){gl_Position=vec4(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp sampler2DArray;
uniform sampler2DArray G;uniform sampler2D C,L;uniform vec2 full,cell,off,view;uniform vec3 bg;uniform float glow,lod;out vec4 o;
void main(){
  vec2 q=(vec2(gl_FragCoord.x,view.y-gl_FragCoord.y)/view*full+off)/cell;
  vec4 c=texelFetch(C,ivec2(q),0);
  vec3 k=mix(bg,c.rgb,textureLod(G,vec3(fract(q),floor(c.a*255.+.5)),lod).r);
  if(glow>0.)k=1.-(1.-k)*(1.-min(texture(L,q/vec2(textureSize(L,0))).rgb*glow,1.));
  o=vec4(k,1.);
}`;

  function boot() {
    gl = glc.getContext("webgl2", { alpha: false, antialias: false, depth: false });
    if (!gl) return;
    had = true;
    gen++;
    const p = gl.createProgram();
    for (const [t, c] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) {
      const s = gl.createShader(t);
      gl.shaderSource(s, c);
      gl.compileShader(s);
      gl.attachShader(p, s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      console.error(gl.getProgramInfoLog(p));
      gl = null;
      return;
    }
    gl.useProgram(p);
    U = {};
    for (const k of ["G", "C", "L", "full", "cell", "off", "view", "bg", "glow", "lod"]) {
      U[k] = gl.getUniformLocation(p, k);
    }
    gl.uniform1i(U.G, 0);
    gl.uniform1i(U.C, 1);
    gl.uniform1i(U.L, 2);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    for (const u of [1, 2]) {
      gl.activeTexture(gl.TEXTURE0 + u);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      const f = u === 1 ? gl.NEAREST : gl.LINEAR;
      for (const [k, v] of [["MIN_FILTER", f], ["MAG_FILTER", f], ["WRAP_S", gl.CLAMP_TO_EDGE],
        ["WRAP_T", gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D,
        gl["TEXTURE_" + k], v);
      cells(u, 1, 1, new Uint8Array(4));
    }
    LIM = Math.min(gl.getParameter(gl.MAX_TEXTURE_SIZE), gl.getParameter(gl.MAX_RENDERBUFFER_SIZE));
  }
  const cells = (u, w, h, d) => {
    gl.activeTexture(gl.TEXTURE0 + u);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, d);
  };
  glc.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    gl = null;
  });
  glc.addEventListener("webglcontextrestored", () => {
    boot();
    wake();
  });

  function render(B, w, h) {
    // returns a canvas holding the finished frame
    const { at, n, rows, px } = B;
    if (!gl || w > LIM || h > LIM) {
      flat.width = w;
      flat.height = h;
      const g = flat.getContext("2d"), k = w / B.W, kana = B.s.set === "kana";
      g.fillStyle = B.s.bg;
      g.fillRect(0, 0, w, h);
      g.setTransform(k, 0, 0, k, -B.ox * k, -B.oy * k);
      g.font = `700 ${B.fs}px ${kana ? '"M PLUS 1 Code",' : ""}${FONT}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      if (kana) g.transform(-1, 0, 0, 1, n * B.cw, 0);
      for (let i = 0; i < B.N; i++) {
        const o = i * 4;
        if (px[o + 3]) {
          g.fillStyle = `rgb(${px[o]},${px[o + 1]},${px[o + 2]})`;
          const x = kana ? n - 1 - i % n : i % n;
          g.fillText(at.list[px[o + 3]], (x + 0.5) * B.cw, ((i / n | 0) + 0.5) * B.ch);
        }
      }
      return flat;
    }
    gl.activeTexture(gl.TEXTURE0);
    if (at.gen !== gen) {
      at.gen = gen;
      at.tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, at.tex);
      gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.R8, at.cw, at.ch, at.list.length, 0,
        gl.RED, gl.UNSIGNED_BYTE, at.bits);
      gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
      for (const [k, v] of [["MIN_FILTER", gl.LINEAR_MIPMAP_LINEAR], ["MAG_FILTER", gl.LINEAR],
        ["WRAP_S", gl.CLAMP_TO_EDGE], ["WRAP_T", gl.CLAMP_TO_EDGE]]) {
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl["TEXTURE_" + k], v);
      }
    } else gl.bindTexture(gl.TEXTURE_2D_ARRAY, at.tex);
    cells(1, n, rows, px);
    if (B.lt) cells(2, n, rows, B.lt);
    if (glc.width !== w) glc.width = w;
    if (glc.height !== h) glc.height = h;
    gl.viewport(0, 0, w, h);
    gl.uniform2f(U.full, B.W, B.H);
    gl.uniform2f(U.cell, B.cw, B.ch);
    gl.uniform2f(U.off, B.ox, B.oy);
    gl.uniform2f(U.view, w, h);
    gl.uniform3f(U.bg, ...B.bg.map((v) => v / 255));
    gl.uniform1f(U.glow, B.lt ? B.s.glow : 0);
    gl.uniform1f(U.lod, Math.max(0, Math.log2(B.W / w)));
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return glc;
  }

  // Shrinking a lot in one go loses the hollow letters, so small previews are drawn at half size first.
  function onto(g, B, w, h) {
    const k = Math.max(w / B.W, 0.5);
    g.imageSmoothingQuality = "high";
    g.drawImage(render(B, Math.round(B.W * k), Math.round(B.H * k)), 0, 0, w, h);
  }

  /* The live preview */
  let B = null;
  let dirty = true;
  let phase = 0;
  let last = 0;
  let id = 0;
  let busy = false;
  let playing = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ready = () => {
    if (dirty || !B) {
      hold(T(), source());
      B = prepare(S, T(), source());
      dirty = false;
    }
    return B;
  };
  const wake = () => {
    if (!id) id = requestAnimationFrame(loop);
  };

  function loop(now) {
    id = 0;
    if (busy) return;
    const go = playing && S.anim !== "still" && !$("dlg").open, gone = now - last;
    if (go && !dirty && gone < 30) {
      wake();
      return;
    }
    if (go) phase = (phase + Math.min(gone, 120) / 1e3 / S.loop) % 1;
    last = now;
    ready();
    preview();
    if (go) wake();
  }

  function preview() {
    const t = T(), z = devicePixelRatio || 1;
    const k = Math.min(cv.clientWidth * z / t.w, cv.clientHeight * z / t.h, 1);
    const w = Math.round(t.w * k), h = Math.round(t.h * k);
    if (!w || !h) return;
    if (cv.width !== w) cv.width = w;
    if (cv.height !== h) cv.height = h;
    frame(B, phase);
    onto(cvx, B, w, h);
  }

  // Each look, tried on the picture that is open now. One is drawn at a time, so the page never freezes.
  const due = new Set(), TILE = 160, MINE = 100; // numbers from MINE up are the looks the visitor kept
  let later;

  function thumbs(only) {
    for (const i of only || [...LOOKS.keys(), ...kept.map((_, i) => MINE + i)]) due.add(i);
    clearTimeout(later);
    later = setTimeout(thumb, 80);
  }

  function thumb() {
    if (busy) return later = setTimeout(thumb, 300);
    const [i] = due;
    if (i === undefined) return wake();
    due.delete(i);
    const l = LOOKS[i] || kept[i - MINE], tile = i < MINE ? $("looks").children[i] : $("kept").children[i - MINE];
    if (!l || !tile) return later = setTimeout(thumb, 0);
    const b = prepare({ ...S, ...l.s, loop: 8, quiet: 0 },
      { w: TILE, h: TILE, cols: 32, zoom: 1, cx: 0.5, cy: 0.5 }, photo || scene(TILE, TILE));
    frame(b, 0.3);
    tile.firstChild.getContext("2d").drawImage(render(b, TILE, TILE), 0, 0);
    later = setTimeout(thumb, 0);
  }

  /* Fonts */
  function measure() {
    sg.setTransform(1, 0, 0, 1, 0, 0);
    sg.font = `700 100px ${FONT}`;
    adv = sg.measureText("M").width / 100 || 0.6;
    atlases.clear();
    dirty = true;
    wake();
    thumbs();
  }

  // The font comes in parts, one for each alphabet. Fetches the part the visitor's own words need.
  async function spell() {
    const f = '700 40px "JetBrains Mono"', t = S.text;
    try {
      if (S.set !== "words" || document.fonts.check(f, t)) return;
      await Promise.race([document.fonts.load(f, t), rest(4e3)]);
      if (document.fonts.check(f, t)) measure();
    } catch {}
  }

  /* Remembering: settings with undo, and the photo, both only in this browser */
  const past = [];
  const next = [];
  let cur;
  let kt;
  let settled = false; // becomes true once the saved photo is back, or there turns out to be none
  // for settings that only change how the picture moves, so it does not have to be read again
  const nudge = () => {
    wake();
    clearTimeout(kt);
    kt = setTimeout(commit, 350);
    if (sour) say(""); // an old complaint goes away with the next change
  };
  const touch = () => {
    dirty = true;
    nudge();
  };
  const store = (keep) => {
    if (keep) try {
      localStorage.setItem(KEY, cur);
    } catch {}
    $("undo").disabled = !past.length;
    $("redo").disabled = !next.length;
  };

  // passing: a look that came with a link is not stored until the visitor changes something
  function commit(passing) {
    clearTimeout(kt);
    if (!settled) return;
    hold(T(), source());
    const j = JSON.stringify(S);
    if (j === cur) return;
    past.push(cur);
    if (past.length > 80) past.shift();
    next.length = 0;
    cur = j;
    store(!passing);
  }

  function step(from, to) {
    commit();
    if (!from.length) return;
    to.push(cur);
    cur = from.pop();
    S = JSON.parse(cur);
    hold(T(), source()); // the photo may be another one by now
    cur = JSON.stringify(S);
    store(true);
    spell();
    sync();
    guide();
    fit();
    dirty = true;
    wake();
  }
  const db = (mode, f) => new Promise((ok, no) => {
    const r = indexedDB.open("ascii-wallpaper", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("p");
    r.onerror = () => no(r.error);
    r.onsuccess = () => {
      const q = f(r.result.transaction("p", mode).objectStore("p"));
      q.onsuccess = () => {
        ok(q.result);
        r.result.close();
      };
      q.onerror = () => no(q.error);
    };
  });

  /* Device frame and controls */
  function fit() {
    const t = T(), ph = t.h > t.w, room = $("room"), b = ph ? 7 : 9;
    document.body.classList.toggle("tall", ph);
    const aw = room.clientWidth - 2 * b - 8, ah = room.clientHeight - 2 * b - 22, k = Math.min(aw / t.w, ah / t.h);
    if (k <= 0) return;
    $("dev").style.cssText = `--b:${b}px;--r:${ph ? Math.max(14, t.w * k * 0.11) : 14}px`;
    $("scr").style.width = t.w * k + "px";
    $("scr").style.height = t.h * k + "px";
    wake();
  }

  function guide() {
    const g = $("guide"), t = T();
    g.hidden = !S.guides;
    const box = (l, tp, w) => `<i style="left:${l}%;top:${tp}%;width:${w}%;aspect-ratio:1"></i>`;
    const day = (new Date()).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
    g.innerHTML = t.h > t.w
      ? `<div class="clock"><small>${day}</small>9:41</div>`
        + [0, 1, 2, 3].map((i) => box(8 + i * 22.5, 88, 16.5)).join("")
      : [0, 1, 2, 3, 4].map((i) => box(1.5, 4 + i * 14, 3.6)).join("")
        + `<i style="left:0;right:0;bottom:0;height:4.4%;border-radius:0;border-width:1px 0 0"></i>`;
  }
  const press = (el, on) => el.setAttribute("aria-pressed", on);
  const pc = (v) => Math.round(v * 100) + "%";
  const SAMPLE = matchMedia("(pointer: coarse)").matches
    ? "Showing the sample. Your photo stays on this device."
    : "Showing the sample. You can also drop or paste a picture. It stays on this device.";

  function sync() {
    const t = T(), mv = S.anim !== "still", a = ANIMS[S.anim];
    for (const k of ["phone", "laptop"]) press($("t-" + k), S.target === k);
    for (const [id, k] of [["sets", "set"], ["anims", "anim"]]) {
      for (const b of $(id).children) press(b, b.dataset.k === S[k]);
    }
    [...$("pals").children].forEach((b, i) =>
      press(b, !S.own && PALS[i][1] === S.bg && PALS[i][2] === S.ink && PALS[i][3] === S.hi));
    [...$("looks").children].forEach((b, i) =>
      press(b, same(LOOKS[i])));
    const mine = worn();
    [...$("kept").children].forEach((b, i) => press(b, i === mine));
    $("mylooks").hidden = !kept.length;
    $("edit").hidden = mine < 0;
    if (mine >= 0 && document.activeElement !== $("lname")) $("lname").value = kept[mine].n;
    $("text").hidden = S.set !== "words";
    if ($("text").value !== S.text) $("text").value = S.text;
    for (const k of ["contrast", "bright", "sharp", "glow", "power", "speed", "loop", "quiet", "bg", "ink", "hi"]) {
      $(k).value = S[k];
    }
    for (const k of ["invert", "guides"]) $(k).checked = S[k];
    press($("own"), S.own);
    const pal = PALS.find((p) => p[1] === S.bg && p[2] === S.ink && p[3] === S.hi);
    $("pal-n").textContent = S.own ? "Using the colours in the picture" : pal ? pal[0] : "Your own colours";
    const go = reach(t, source());
    for (const [id, c, [a, b]] of [["panx", t.cx, go.x], ["pany", t.cy, go.y]]) {
      const v = b - a > 1e-3 ? (c - a) / (b - a) : 0.5;
      $(id).value = v;
      $(id).disabled = b - a <= 1e-3;
      $(id + "-v").value = pc(v);
    }
    $("motion").hidden = $("play").hidden = !mv;
    $("play").textContent = playing ? "Pause" : "Play";
    $("power-l").hidden = !a.p;
    $("power-n").textContent = a.p || "";
    $("zoom").value = t.zoom;
    $("cols").value = t.cols;
    $("zoom-v").value = pc(t.zoom);
    $("cols-v").value = Math.ceil(t.w / Math.max(4, Math.round(t.w / t.cols))) + " characters across";
    for (const k of ["contrast", "sharp", "glow", "power", "speed", "quiet"]) $(k + "-v").value = pc(S[k]);
    $("quiet-l").hidden = t.h <= t.w;
    $("bright-v").value = (S.bright > 0 ? "+" : "") + Math.round(S.bright * 100);
    const list = sizes(), at = list.findIndex((x) => x[1] === t.w && x[2] === t.h);
    $("size").innerHTML = list.map(([n, w, h], i) => `<option value="${i}">${n}: ${w} × ${h}</option>`).join("")
      + '<option value="-1">Custom size</option>';
    $("size").value = at;
    $("w").value = t.w;
    $("h").value = t.h;
    $("sample").hidden = !photo;
    $("pick").classList.toggle("first", !photo);
    const film = mv && FILMS;
    $("save").textContent = film ? "Make video" : "Make picture";
    $("still").hidden = !film;
    $("about").textContent = !film ? `${t.w} × ${t.h} pixels` : "Pictures work everywhere. Videos may need an app.";
    // screen readers say "120%" rather than "1.2"
    for (const o of document.querySelectorAll("label.s output")) {
      o.parentNode.querySelector("input").setAttribute("aria-valuetext", o.value);
    }
  }
  const all = () => {
    sync();
    guide();
    fit();
    touch();
  };
  // Messages go away by themselves. "stay" ones wait to be replaced, and "bad" ones wait for the next change.
  let sour = false, quiet;
  const say = (m, how) => {
    clearTimeout(quiet);
    $("msg").textContent = m;
    sour = how === "bad";
    if (m && !how) quiet = setTimeout(say, 8e3, "");
  };

  function resize(w, h) {
    const t = T();
    w = clamp(Math.round(w) || t.w, 200, 5e3);
    h = clamp(Math.round(h) || t.h, 200, 5e3);
    const over = Math.sqrt(w * h / 16e6);
    if (over > 1) {
      w = Math.floor(w / over);
      h = Math.floor(h / over);
      say("That is larger than phones can draw, so it was scaled down.");
    }
    t.w = w;
    t.h = h;
    all();
  }

  function zoomTo(z) {
    T().zoom = clamp(z, 0.3, 5);
    hold(T(), source());
    sync();
    touch();
  }

  /* Pictures in */
  async function read(blob) {
    const url = URL.createObjectURL(blob), im = new Image();
    try {
      im.src = url;
      await im.decode();
      if (!im.naturalWidth) throw 0;
      const z = Math.min(1, 2400 / Math.max(im.naturalWidth, im.naturalHeight));
      const c = canvas(Math.max(1, Math.round(im.naturalWidth * z)), Math.max(1, Math.round(im.naturalHeight * z)));
      const g = c.getContext("2d", { willReadFrequently: true });
      g.imageSmoothingQuality = "high";
      g.drawImage(im, 0, 0, c.width, c.height);
      g.getImageData(0, 0, 1, 1); // fails here, not later, if the browser will not let a page read this picture
      return c;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  const finger = matchMedia("(pointer: coarse)").matches;
  const named = (n) => $("which").textContent = `Showing ${n.length > 32 ? "your photo" : n}. It stays on this device.${
    finger ? " Drag the preview to move it." : ""}`;

  // Counts the pictures asked for, and remembers which one is showing, so a slow one cannot replace one chosen
  // after it.
  let turn = 0, shown = 0;

  async function open(file) {
    if (!file) return;
    const my = ++turn;
    let im;
    try {
      im = await read(file);
    } catch {
      return my > shown && say("That picture could not be opened. Try a JPG or PNG.", "bad");
    }
    if (my < shown) return;
    shown = my;
    photo = im;
    const name = file.name || "your pasted picture";
    centre();
    named(name);
    say("");
    all();
    thumbs();
    // only kept if it is still the one in use when it is ready to be saved
    im.toBlob((blob) => {
      if (photo === im) db("readwrite", (s) => s.put({ name, blob }, "photo")).catch(() => {});
    }, "image/webp", 0.92);
  }
  const centre = () => {
    for (const t of Object.values(S.t)) Object.assign(t, { zoom: 1, cx: 0.5, cy: 0.5 });
  };

  /* Pictures and videos out */
  const STEPS = {
    "phone still": [
      "iPhone: tap Share, then Save Image. Open it in Photos, tap Share, then Use as Wallpaper.",
      "Android: open it in your gallery app and choose Set as wallpaper from the menu."
    ],
    "phone video": [
      "Samsung: open it in Gallery, tap the three dots, then Set as wallpaper, then Lock screen.",
      "iPhone and other Android phones: you need a separate app that can use a video as wallpaper."
    ],
    "laptop still": [
      "Windows: right-click the saved file, then Set as desktop background.",
      "Mac: open System Settings, then Wallpaper, and add the saved file."
    ],
    "laptop video": [
      "Windows: install the free Lively Wallpaper app and add the saved file to it.",
      "Mac: you need a separate app that can use a video as wallpaper."
    ]
  };
  const SEND = "Moving it from a laptop to a phone? Send it as a file, because chat apps shrink pictures and videos.";
  let done, doneUrl;

  // Shows the finished file, with ways to keep it.
  const ios = "standalone" in navigator && navigator.maxTouchPoints > 1;

  function finish(blob, name, text, kind) {
    const film = blob.type === "video/mp4", phone = kind === "phone";
    done = new File([blob], name, { type: blob.type });
    if (doneUrl) URL.revokeObjectURL(doneUrl);
    doneUrl = URL.createObjectURL(done);
    $("out").hidden = film;
    $("vid").hidden = !film;
    $(film ? "vid" : "out").src = doneUrl;
    $("keep").textContent = film ? "Save video" : "Save picture";
    $("dlg").classList.toggle("wide", !phone);
    $("how").open = false;
    $("pair").textContent = `Make the ${phone ? "laptop" : "phone"} one too`;
    const send = !!navigator.canShare?.({ files: [done] });
    $("share").hidden = !send;
    // on an iPhone or iPad, sharing is the way into Photos
    const hand = send && ios;
    $("share").classList.toggle("main", hand);
    $("keep").classList.toggle("main", !hand);
    const steps = STEPS[(phone ? "phone" : "laptop") + (film ? " video" : " still")];
    $("steps").replaceChildren(...[...steps, ...phone ? [SEND] : []].map((x) => {
      const li = document.createElement("li");
      li.textContent = x;
      return li;
    }));
    say("");
    $("dlgmsg").textContent = text;
    if (!$("dlg").open) $("dlg").showModal();
    $(hand ? "share" : "keep").focus({ preventScroll: true });
    if (film && !matchMedia("(prefers-reduced-motion: reduce)").matches) $("vid").play().catch(() => {});
  }
  const weight = (blob) => blob.size < 95e4 ? Math.round(blob.size / 1e3) + " KB" : (blob.size / 1e6).toFixed(1) + " MB";

  async function picture() {
    if (busy) return;
    busy = true;
    say("Preparing the picture…", "stay");
    try {
      await spell();
      const kind = S.target;
      ready();
      frame(B, phase);
      const { W, H } = B, c = canvas(W, H);
      c.getContext("2d").drawImage(render(B, W, H), 0, 0);
      const blob = await new Promise((ok) => c.toBlob(ok, "image/png"));
      finish(blob, `ascii-${kind}-${W}x${H}.png`, `${W} × ${H} picture, ${weight(blob)}.`, kind);
    } catch {
      say("The picture could not be made at this size. Try a smaller one.", "bad");
    }
    busy = false;
    wake();
  }
  const rest = (ms) => new Promise((r) => setTimeout(r, ms));

  // The library that packs frames into an MP4, fetched the first time it is needed.
  const lib = () => window.Mp4Muxer ? 0 : new Promise((ok, no) => document.head.append(
    Object.assign(document.createElement("script"), {
      src: "https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.js",
      integrity: "sha256-zE0wvSC5/+CxX1nPDePhkwYmzNRqUUbjbk1hnX/s9j0=",
      crossOrigin: "anonymous",
      onload: ok,
      onerror: () => no(Error("lib"))
    })
  ));
  const FILMS = typeof VideoEncoder !== "undefined";
  let told = 0;
  let stop = false;
  let halt = () => {};

  // Lets the page breathe between frames. Browsers slow setTimeout down in a hidden page, but not this.
  const breath = () => new Promise((r) => {
    const c = new MessageChannel();
    c.port1.onmessage = () => {
      c.port1.close();
      r();
    };
    c.port2.postMessage(0);
  });

  // lively: movements with a lot going on in every frame need more data to stay sharp
  async function encode(s, t, src, lively, halted = new Promise(() => {})) {
    const { w, h } = t, fps = 30, F = Math.round(s.loop * fps);
    // H.264 levels limit how many 16 by 16 blocks a frame may have
    const mb = Math.ceil(w / 16) * Math.ceil(h / 16), level = mb <= 8192 ? "28" : mb <= 19660 ? "32" : "33";
    const most = level === "28" ? 2e7 : lively ? 6e7 : 45e6;
    let cfg, fail;
    for (const p of ["6400", "4d00", "42e0"]) {
      const c = { codec: "avc1." + p + level, width: w, height: h, framerate: fps,
        bitrate: Math.round(clamp(w * h * fps * (lively ? 0.33 : 0.2), 6e6, most)),
        latencyMode: "quality", avc: { format: "avc" } };
      if ((await VideoEncoder.isConfigSupported(c).catch(() => ({}))).supported) {
        cfg = c;
        break;
      }
    }
    if (!cfg) throw Error("size");
    const target = new Mp4Muxer.ArrayBufferTarget();
    const video = { codec: "avc", width: w, height: h, frameRate: fps };
    const mux = new Mp4Muxer.Muxer({ target, fastStart: "in-memory", video });
    const enc = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: (e) => fail = e });
    enc.configure(cfg);
    const chip = gl, began = gen;
    const check = () => {
      if (stop) throw Error("stop");
      if (fail) throw fail;
      // without the graphics chip the rest of the video would look different
      if (chip && (gl !== chip || gen !== began || chip.isContextLost())) throw Error("lost");
    };
    try {
      const X = prepare(s, t, src);
      for (let f = 0; f < F; f++) {
        frame(X, f / F);
        const c = render(X, w, h);
        check();
        const v = new VideoFrame(c, { timestamp: Math.round(f * 1e6 / fps), duration: Math.round(1e6 / fps) });
        enc.encode(v, { keyFrame: f % 60 === 0 });
        v.close();
        if (f % 4 === 0) {
          progress(f / F);
          cvx.drawImage(c, 0, 0, cv.width, cv.height);
          await breath();
        }
        while (enc.encodeQueueSize > 4) {
          check();
          await Promise.race([new Promise((r) => enc.addEventListener("dequeue", r, { once: true })), rest(100), halted]);
        }
      }
      const flushed = enc.flush();
      flushed.catch(() => {});
      await Promise.race([flushed, halted]);
      check();
    } finally {
      if (enc.state !== "closed") enc.close();
    }
    mux.finalize();
    return new Blob([target.buffer], { type: "video/mp4" });
  }

  function progress(v) {
    $("prog").value = v;
    $("pct").textContent = `Making your video, ${Math.round(v * 100)}%`;
    // read out now and then, not at every step
    const q = Math.floor(v * 4) * 25;
    if (q > told) $("sr").textContent = `${q}% done`;
    told = q;
  }

  async function film() {
    if (busy) return;
    const s = structuredClone(S), t = s.t[s.target], src = source(), lively = /^(fire|rain|snow|glitch)$/.test(s.anim);
    let blob, w, h, why, awake, left = document.hidden, again = 3;
    busy = true;
    stop = false;
    const halted = new Promise((r) => halt = r);
    const seen = () => new Promise((r) => document.hidden ? document.addEventListener("visibilitychange", r, { once: true }) : r());
    // phones would sleep halfway, and they drop this request whenever the page is hidden
    const stay = async () => {
      if (document.hidden) return left = true;
      const lock = await navigator.wakeLock?.request("screen").catch(() => null);
      busy ? awake = lock : lock?.release();
    };
    document.addEventListener("visibilitychange", stay);
    $("acts").hidden = true;
    $("work").hidden = false;
    $("cancel").focus({ preventScroll: true });
    progress(0);
    say("Keep this page open.", "stay");
    try {
      stay();
      await Promise.race([Promise.all([spell(), lib()]), halted]);
      if (stop) throw Error("stop");
      // full size with more data, then with less, then smaller, because some phones cannot encode very tall video
      const tries = [[1, lively], [1, false], [0.75, false], [0.5, false]];
      for (let i = 0; i < tries.length && !blob; ) {
        const [k, more] = tries[i];
        w = Math.floor(t.w * k / 2) * 2;
        h = Math.floor(t.h * k / 2) * 2;
        left = document.hidden;
        try {
          blob = await encode(s, { ...t, w, h }, src, more, halted);
        } catch (e) {
          if (stop) throw e;
          why = e;
          console.warn(e);
          // an interruption says nothing about the size, so the same one gets another go
          if (e.message === "lost" || e.name === "QuotaExceededError" || left) {
            why = Error("cut");
            if (!again--) throw why;
            say("The video was interrupted, so it is starting again. Keep this page open.", "stay");
            await Promise.race([seen(), halted]);
            for (let n = 0; n < 50 && had && !gl && !stop; n++) await rest(100);
          } else i++;
        }
        if (stop) throw Error("stop");
      }
      if (!blob) throw why;
    } catch (e) {
      blob = null;
      say(stop ? "Stopped. Nothing was saved." : e?.message === "lib"
        ? "The video maker could not load. Check your internet connection and try again."
        : e?.message === "cut" ? "The video kept being interrupted. Keep this page open and try again."
        : "This device could not make the video. Try a smaller size under Size.", "bad");
    }
    busy = false;
    document.removeEventListener("visibilitychange", stay);
    awake?.release();
    const here = document.activeElement === $("cancel") || document.activeElement === document.body;
    $("acts").hidden = false;
    $("work").hidden = true;
    if (here) $("save").focus({ preventScroll: true });
    wake();
    if (blob) finish(blob, `ascii-${s.anim}-${s.target}-${w}x${h}.mp4`,
      `${w} × ${h} video, ${s.loop} seconds, ${weight(blob)}.${w < t.w - 1
        ? " This device could not make it any larger." : ""}`, s.target);
  }

  /* Wiring */
  const chips = (o) => Object.entries(o)
    .map(([k, s]) => `<button type="button" data-k="${k}">${s.n}</button>`).join("");
  $("sets").innerHTML = chips(SETS);
  $("anims").innerHTML = chips(ANIMS);
  $("pals").innerHTML = PALS.map(([n, b, i, h]) =>
    `<button type="button" title="${n}" aria-label="${n}" style="background:${b};color:${i}">a<span style="color:${h}">@#</span></button>`
  ).join("");
  $("looks").innerHTML = LOOKS.map((l) =>
    `<button type="button"><canvas width="${TILE}" height="${TILE}"></canvas>${l.n}</button>`
  ).join("");
  const across = (k, size) => clamp(Math.round(DETAIL[k] * size), 40, 320);
  const wear = (l) => {
    Object.assign(S, l.s);
    for (const k in DETAIL) S.t[k].cols = across(k, l.size);
    all();
  };
  [...$("looks").children].forEach((b, i) => b.onclick = () => wear(LOOKS[i]));
  // What goes well with each movement: characters, then colours. Without colours, any will do.
  const night = PALS.filter((p) => lum(rgb(p[1])) < 0.2).map((p) => p[0]), any = PALS.map((p) => p[0]);
  const PAIRS = {
    still: [["fine", "soft", "lines"], any], rain: [["kana", "kana", "binary", "classic"], night],
    snow: [["soft", "fine"], ["Moonlight", "Chalk", "Frost", "Lagoon", "Grape", "Blueprint"]],
    fire: [["fine", "soft", "classic"], ["Ember", "Amber", "Sunset", "Signal", "Chalk"]],
    waves: [["lines", "fine", "soft"], any], ripple: [["fine", "soft", "lines"], night],
    twinkle: [["fine", "soft", "classic"], night], sweep: [["lines", "soft", "fine", "binary"], any],
    decode: [["binary", "classic", "fine"], night], glitch: [["classic", "fine", "binary"], ["Neon", "Signal", "Terminal", "Grape", "Chalk"]],
    depth: [["fine", "soft"], any]
  };
  $("dice").onclick = () => {
    const one = (a) => a[Math.random() * a.length | 0], a = one(Object.keys(PAIRS).filter((k) => k !== S.anim)),
      [sets, pals] = PAIRS[a], set = one(sets), luck = Math.random();
    const l = look("", set, a, one(pals.filter((n) => PALS.find((p) => p[0] === n)[1] !== S.bg)),
      { glow: one([0.2, 0.3, 0.5]) }, set === "kana" || set === "binary" ? one([0.7, 0.85]) : one([0.85, 1, 1.25]));
    // now and then the colours come from the photo
    if (photo && luck < 0.2) Object.assign(l.s, matched());
    else if (luck > 0.85 && pals !== PAIRS.fire[1]) Object.assign(l.s, { bg: "#000000", ink: "#8c8c8c", hi: "#ffffff", own: true });
    wear(l);
  };

  /* Looks the visitor keeps, and links that carry a look */
  const RANGE = { contrast: [0.4, 2.5], bright: [-0.5, 0.5], sharp: [0, 1.5], glow: [0, 1], speed: [0.3, 2.5], power: [0, 1] };
  const SITE = "https://zade-afk.github.io/ascii-wallpaper/";

  // Builds a look out of loose values and gives nothing back unless every one of them is as it should be. Links
  // can come from anyone, so nothing in them is trusted.
  function checked(get) {
    const s = { set: get("set"), anim: get("anim") };
    if (!Object.hasOwn(SETS, s.set) || !Object.hasOwn(ANIMS, s.anim)) return null;
    for (const k of ["bg", "ink", "hi"]) {
      const v = String(get(k)).toLowerCase();
      if (!/^#[0-9a-f]{6}$/.test(v)) return null;
      s[k] = v;
    }
    for (const k of ["own", "invert"]) s[k] = /^(1|true)$/.test(get(k));
    for (const k in RANGE) {
      const v = parseFloat(get(k));
      if (!Number.isFinite(v)) return null;
      s[k] = clamp(v, ...RANGE[k]);
    }
    if (s.set === "words") s.text = String(get("text") ?? "").slice(0, 300);
    const size = parseFloat(get("size"));
    return { n: String(get("n") ?? "").slice(0, 24), size: Number.isFinite(size) ? clamp(size, 0.15, 3.2) : 1, s };
  }
  const present = () => checked((k) => k === "size" ? (T().cols / DETAIL[S.target]).toFixed(4) : k === "n" ? "" : S[k]);

  const KEPT = "ascii-wallpaper-looks";
  let kept = [];
  const load = () => {
    kept = [];
    try {
      kept = JSON.parse(localStorage.getItem(KEPT)).map((l) => l?.s && checked((k) => k === "n" || k === "size" ? l[k] : l.s[k]))
        .filter(Boolean).slice(0, 24);
    } catch {}
  };
  load();
  const same = (l) => Object.entries(l.s).every(([k, v]) => S[k] === v);
  // a kept look also remembers its detail
  const worn = () => kept.findIndex((l) => same(l) && T().cols === across(S.target, l.size));
  // another tab changed the kept looks
  addEventListener("storage", (e) => {
    if (e.key && e.key !== KEPT) return;
    load();
    showKept();
    thumbs(kept.map((_, i) => MINE + i));
  });

  function keepLooks() {
    try {
      localStorage.setItem(KEPT, JSON.stringify(kept));
    } catch {
      load();
      say("This browser has no room to store the look.", "bad");
      return false;
    }
    showKept();
    thumbs(kept.map((_, i) => MINE + i));
    return true;
  }

  function showKept() {
    $("kept").replaceChildren(...kept.map((l) => {
      const b = document.createElement("button"), c = canvas(TILE, TILE);
      b.type = "button";
      b.append(c, l.n);
      b.onclick = () => wear(l);
      return b;
    }));
    sync();
  }
  $("hold").onclick = () => {
    if (worn() >= 0) return say("You already have this look under My looks.");
    if (kept.length > 23) return say("You have 24 looks, which is the most. Remove one first.");
    let n = kept.length + 1;
    while (kept.some((l) => l.n === "My look " + n)) n++;
    kept.push({ ...present(), n: "My look " + n });
    if (!keepLooks()) return;
    say("Kept under My looks. You can give it a name there.");
    $("lname").scrollIntoView({ block: "nearest" });
  };
  $("lname").oninput = (e) => {
    const i = worn();
    if (i < 0) return;
    kept[i].n = e.target.value.trim() || "My look";
    $("kept").children[i].lastChild.data = kept[i].n;
    try {
      localStorage.setItem(KEPT, JSON.stringify(kept));
    } catch {}
  };
  $("ldel").onclick = () => {
    const i = worn();
    if (i < 0) return;
    const [l] = kept.splice(i, 1);
    if (!keepLooks()) return;
    $("hold").focus();
    say(`Removed ${l.n}. It is still showing, so Keep look brings it back.`);
  };
  $("link").onclick = async () => {
    const l = present(), q = new URLSearchParams({ size: l.size });
    for (const [k, v] of Object.entries(l.s)) q.set(k, typeof v === "boolean" ? +v : v);
    const url = SITE + "#" + q, what = l.s.set === "words" ? "the look and your words, but not your photo" : "the look, but not your photo";
    try {
      await navigator.clipboard.writeText(url);
      say(`Link copied. It carries ${what}.`);
    } catch {
      say(`Copy this link. It carries ${what}. ${url}`, "stay");
    }
  };

  // Puts on the look in the address, if there is one. Undo brings the visitor's own look back.
  function fromLink() {
    if (location.hash.length < 9) return;
    const q = new URLSearchParams(location.hash.slice(1)), l = q.has("set") && checked((k) => q.get(k));
    if (!q.has("set")) return;
    try {
      history.replaceState(null, "", location.pathname + location.search);
    } catch {}
    if (!l) return say("That link does not hold a look this app knows.");
    commit();
    wear(l);
    commit(true);
    thumbs(LOOKS.flatMap((x, i) => x.s.set === "words" ? [i] : []));
    spell();
    say("Here is the look from the link. Undo brings yours back.");
  }
  addEventListener("hashchange", fromLink);
  $("sets").onclick = (e) => {
    const k = e.target.dataset.k;
    if (k) {
      S.set = k;
      sync();
      touch();
      if (k === "words") $("text").focus();
    }
  };
  $("anims").onclick = (e) => {
    const k = e.target.dataset.k;
    if (k) {
      S.anim = k;
      S.power = ANIMS[k].d;
      if (k !== "still") playing = true;
      sync();
      touch();
    }
  };
  [...$("pals").children].forEach((b, i) => b.onclick = () => {
    [, S.bg, S.ink, S.hi] = PALS[i];
    S.own = false;
    sync();
    touch();
  });
  $("match").onclick = () => {
    Object.assign(S, matched(), { own: false });
    sync();
    touch();
  };
  for (const k of ["phone", "laptop"]) $("t-" + k).onclick = () => {
    S.target = k;
    all();
  };
  for (const k of ["contrast", "bright", "sharp", "glow", "quiet", "power", "speed", "loop"]) $(k).oninput = (e) => {
    S[k] = +e.target.value;
    sync();
    /power|speed|loop/.test(k) ? nudge() : touch();
  };
  // A swipe that scrolls the settings may start on a slider. The browser cancels the touch then, so the slider goes back.
  for (const el of document.querySelectorAll("input[type=range]")) {
    let was;
    el.addEventListener("pointerdown", () => was = el.value, true);
    el.addEventListener("pointercancel", () => {
      if (el.value === was) return;
      el.value = was;
      el.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }
  for (const k of ["bg", "ink", "hi"]) $(k).oninput = (e) => {
    S[k] = e.target.value;
    sync();
    touch();
  };
  $("invert").onchange = (e) => {
    S.invert = e.target.checked;
    sync();
    touch();
  };
  $("own").onclick = () => {
    S.own = !S.own;
    sync();
    touch();
  };
  for (const [id, k, side] of [["panx", "cx", "x"], ["pany", "cy", "y"]]) $(id).oninput = (e) => {
    const [a, b] = reach(T(), source())[side];
    T()[k] = a + (b - a) * e.target.value;
    sync();
    touch();
  };
  $("guides").onchange = (e) => {
    S.guides = e.target.checked;
    guide();
    nudge();
  };
  $("text").oninput = (e) => {
    S.text = e.target.value;
    sync();
    touch();
    thumbs(LOOKS.flatMap((l, i) => l.s.set === "words" ? [i] : []));
    spell();
  };
  $("zoom").oninput = (e) => zoomTo(+e.target.value);
  $("cols").oninput = (e) => {
    T().cols = +e.target.value;
    sync();
    touch();
  };
  $("recentre").onclick = () => {
    Object.assign(T(), { zoom: 1, cx: 0.5, cy: 0.5 });
    hold(T(), source());
    sync();
    touch();
  };
  $("size").onchange = (e) => {
    const x = sizes()[e.target.value];
    x ? resize(x[1], x[2]) : $("w").focus();
  };
  $("w").onchange = $("h").onchange = () => resize(+$("w").value, +$("h").value);
  $("mine").onclick = () => {
    const me = screenSize();
    S.target = me.kind;
    resize(me.w, me.h);
    say(`Set to this screen, ${T().w} × ${T().h}.`);
  };
  $("reset").onclick = () => {
    const k = S.target;
    S = fresh();
    S.target = k;
    all();
    thumbs();
    say("Settings are back to the start. Undo brings yours back.");
  };
  $("undo").onclick = () => step(past, next);
  $("redo").onclick = () => step(next, past);
  addEventListener("keydown", (e) => {
    if (!(e.ctrlKey || e.metaKey) || e.target.matches("input[type=text],input[type=number]")) return;
    const k = e.key.toLowerCase();
    if (k === "z") {
      e.preventDefault();
      e.shiftKey ? step(next, past) : step(past, next);
    } else if (k === "y") {
      e.preventDefault();
      step(next, past);
    }
  });
  $("play").onclick = () => {
    playing = !playing;
    sync();
    wake();
  };
  $("fs").hidden = !document.fullscreenEnabled;
  $("fs").onclick = () => $("scr").requestFullscreen().catch(() => say("Full screen is not available here."));
  document.addEventListener("fullscreenchange", wake);
  $("photo").onchange = (e) => {
    open(e.target.files[0]);
    e.target.value = "";
  };
  $("sample").onclick = () => {
    shown = ++turn;
    photo = null;
    centre();
    $("which").textContent = SAMPLE;
    all();
    thumbs();
    db("readwrite", (s) => s.delete("photo")).catch(() => {});
  };
  $("save").onclick = () => S.anim === "still" || !FILMS ? picture() : film();
  $("still").onclick = picture;
  $("cancel").onclick = () => {
    stop = true;
    halt();
  };
  // the steps open below everything else, so bring them into view
  $("how").ontoggle = () => $("how").open && $("how").scrollIntoView({ block: "end" });
  $("close").onclick = () => {
    $("vid").pause();
    $("dlg").close();
  };
  $("dlg").onclose = () => {
    $("vid").pause();
    wake();
  };
  $("keep").onclick = () => {
    Object.assign(document.createElement("a"), { href: doneUrl, download: done.name }).click();
    $("dlgmsg").textContent = `Saved to your downloads as ${done.name}.`;
    $("how").open = true;
  };
  $("pair").onclick = () => {
    const k = /laptop/.test($("pair").textContent) ? "laptop" : "phone";
    $("dlg").close();
    S.target = k;
    all();
    $("save").focus({ preventScroll: true });
    say(`Here is the ${k} one. Move the picture if you like, then save it.`);
  };
  $("share").onclick = () => navigator.share({ files: [done] }).catch((e) => {
    if (e.name !== "AbortError") $("dlgmsg").textContent = "Sharing did not work here. Use Save instead.";
  });
  addEventListener("paste", (e) => {
    const f = [...e.clipboardData.files].find((f) => f.type.startsWith("image/"));
    if (f) {
      e.preventDefault();
      open(f);
    }
  });
  addEventListener("dragover", (e) => {
    e.preventDefault();
    document.body.classList.add("drop");
  });
  addEventListener("dragleave", (e) => {
    if (!e.relatedTarget) document.body.classList.remove("drop");
  });
  addEventListener("drop", (e) => {
    e.preventDefault();
    document.body.classList.remove("drop");
    open(e.dataTransfer.files[0]);
  });
  const pts = new Map();
  let gap = 0;
  const spread = () => {
    const [a, b] = [...pts.values()];
    return Math.hypot(a.x - b.x, a.y - b.y);
  };

  function move(dx, dy) {
    const t = T(), s = source(), k = scaleOf(t, s);
    t.cx -= dx / (k * s.width);
    t.cy -= dy / (k * s.height);
    hold(t, s);
    sync();
    touch();
  }
  cv.onpointerdown = (e) => {
    cv.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.size === 2) gap = spread();
  };
  cv.onpointermove = (e) => {
    const p = pts.get(e.pointerId);
    if (!p) return;
    const r = T().w / cv.clientWidth;
    const dx = (e.clientX - p.x) * r / pts.size, dy = (e.clientY - p.y) * r / pts.size;
    p.x = e.clientX;
    p.y = e.clientY;
    move(dx, dy);
    if (pts.size === 2) {
      const g = spread();
      if (gap) zoomTo(T().zoom * g / gap);
      gap = g;
    }
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    pts.delete(e.pointerId);
    // a drag that ends only just past the edge was not meant to go there
    const t = T(), s = source(), { tight } = reach(t, s), near = clamp(t.cy, ...tight);
    if (!pts.size && near !== t.cy && Math.abs(near - t.cy) * scaleOf(t, s) * s.height < t.h * 0.04) {
      t.cy = near;
      sync();
      touch();
    }
  };
  cv.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomTo(T().zoom * Math.exp(-e.deltaY * 15e-4));
  }, { passive: false });
  cv.onkeydown = (e) => {
    const m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key],
      d = T().w * 0.03;
    if (m) {
      e.preventDefault();
      move(m[0] * d, m[1] * d);
    } else if (e.key === "+" || e.key === "=") zoomTo(T().zoom * 1.1);
    else if (e.key === "-") zoomTo(T().zoom / 1.1);
  };
  const ro = new ResizeObserver(fit);
  addEventListener("pagehide", () => commit());
  document.addEventListener("visibilitychange", () => document.hidden && commit());

  /* Jump bar: a button for each group of settings, marking the one in view */
  const opts = $("opts"), groups = [...opts.querySelectorAll("section")].filter((x) => x.querySelector("h2"));
  let hop = 0;
  const mark = (i) => [...$("jump").children].forEach((b, k) => {
    if (b.getAttribute("aria-current") === String(k === i)) return;
    b.setAttribute("aria-current", k === i);
    if (k === i) $("jump").scrollTo({ left: b.offsetLeft - 60, behavior: "smooth" });
  });
  groups.forEach((x, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.textContent = x.querySelector("h2").textContent;
    b.onclick = () => {
      x.querySelector("h2").focus({ preventScroll: true });
      hop = performance.now() + 900; // a short last group cannot reach the top, so keep the choice while scrolling
      mark(i);
      opts.scrollTo({ top: x.offsetTop, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    };
    $("jump").append(b);
  });
  opts.onscroll = () => {
    if (performance.now() < hop) return;
    const end = opts.scrollTop + opts.clientHeight > opts.scrollHeight - 4;
    mark(end ? groups.length - 1 : Math.max(0, groups.findLastIndex((x) => x.offsetTop <= opts.scrollTop + 50)));
  };
  mark(0);

  /* Installing, and photos handed over by other apps */
  // Chrome and Edge only make an offer after a visitor has spent about half a minute on the page, and iPhone and
  // iPad never do. So the button is there from the start, and explains the other way until there is an offer.
  const apple = ios && !navigator.standalone;
  let offer;
  // Opens right under the button, and a click anywhere else closes it. Older iPhones get the text at the bottom.
  const hint = (m) => {
    const box = $("hint");
    if (!box.showPopover) return say(m);
    box.textContent = m;
    if (!box.matches(":popover-open")) box.showPopover();
  };
  $("install").hidden = !location.protocol.startsWith("http") || matchMedia("(display-mode: standalone)").matches
    || !(apple || "onbeforeinstallprompt" in window);
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    offer = e;
  });
  addEventListener("appinstalled", () => {
    $("install").hidden = true;
    hint("Installed. You can now open it like any other app.");
  });
  $("install").onclick = () => {
    if (offer) {
      offer.prompt();
      offer = null;
    } else hint(apple ? "In Safari, tap Share, then Add to Home Screen."
      : matchMedia("(pointer: coarse)").matches ? "Open the browser menu, then tap Add to Home screen."
      : "Click the install icon in the address bar, or look for Install in the browser menu.");
  };
  if (location.protocol.startsWith("http")) navigator.serviceWorker?.register("sw.js").catch(() => {});
  window.launchQueue?.setConsumer(async ({ files }) => {
    if (files?.length) open(await files[0].getFile()); // "Open with" on a laptop
  });

  // A photo sent from another app's share menu. sw.js leaves it here.
  async function shared() {
    const c = await caches.open("ascii-wallpaper-extra"), r = await c.match("shared-photo");
    if (!r) return;
    await c.delete("shared-photo");
    return new File([await r.blob()], decodeURIComponent(r.headers.get("x-name") || "") || "your shared picture");
  }

  async function start() {
    let old, sent;
    try {
      old = JSON.parse(localStorage.getItem(KEY));
    } catch {}
    if (old?.t?.phone && old.t.laptop) {
      // settings saved by earlier versions open looking the way they did
      const f = { ...fresh(), quiet: 0 };
      if (!old.anim) Object.assign(f, { anim: "still", glow: 0 });
      S = { ...f, ...old, t: { phone: { ...f.t.phone, ...old.t.phone }, laptop: { ...f.t.laptop, ...old.t.laptop } } };
      if (!SETS[S.set]) S.set = "classic";
      if (!ANIMS[S.anim]) S.anim = "still";
    } else if (innerWidth > innerHeight && innerWidth >= 860) S.target = "laptop";
    cur = JSON.stringify(S);
    const framed = JSON.stringify(S.t);
    $("which").textContent = SAMPLE;
    boot();
    showKept();
    // draw at once, then again when the web fonts and any saved photo arrive
    measure();
    sync();
    guide();
    fit();
    ro.observe($("room"));
    const fonts = Promise.all([document.fonts.load('700 40px "JetBrains Mono"', "@#M."),
      document.fonts.load('700 40px "M PLUS 1 Code"', "ｱﾝ")]).then(measure).then(spell).catch(() => {});
    try {
      sent = await shared();
    } catch {}
    if (sent) await open(sent);
    const my = shown;
    if (!photo) try {
      const p = await db("readonly", (s) => s.get("photo")), im = p && await read(p.blob);
      if (im && !photo && my === shown) {
        photo = im;
        const was = JSON.parse(framed); // the sample shown meanwhile must not move the photo
        for (const k in was) Object.assign(S.t[k], { cx: was[k].cx, cy: was[k].cy });
        named(p.name);
        sync();
        dirty = true;
        wake();
        thumbs();
      }
    } catch {}
    settled = true;
    hold(T(), source());
    if (kt) commit();
    else cur = JSON.stringify(S);
    fromLink();
    await fonts;
  }
  start();
})();
