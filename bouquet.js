(function () {
  const TAU = Math.PI * 2;
  const PI = Math.PI;

  const GROUP_WRAPPER = 0;
  const GROUP_STEM = 1;
  const GROUP_LEAF = 2;
  const GROUP_TULIP = 3;
  const GROUP_BOW = 4;
  const GROUP_FILLER = 5;

  const MAT_WRAPPER = 0;
  const MAT_STEM = 1;
  const MAT_PETAL = 2;
  const MAT_BOW = 3;
  const MAT_DEW = 4;
  const MAT_CENTER = 5;
  const MAT_FILLER = 6;

  // Bow sub-part tags stored in `delay` for sequential 3-beat tying ceremony
  const BOW_BAND = 0.1;
  const BOW_KNOT = 0.2;
  const BOW_LOOP = 0.3;
  const BOW_TAIL = 0.4;

  // Golden-hour peachy coral-rose, deep forest-green, warm kraft & silky dusty-rose palettes
  const PETAL_BUD = [148, 42, 58];
  const PETAL_BASE = [104, 24, 36];
  const PETAL_DEEP = [174, 48, 66];
  const PETAL_PINK = [236, 100, 114];
  const PETAL_PALE = [255, 214, 216];

  const WRAPPER_DARK = [62, 40, 22];
  const WRAPPER_MID = [164, 124, 80];
  const WRAPPER_LIGHT = [226, 190, 138];

  const BOW_DARK = [92, 36, 42];
  const BOW_MID = [178, 96, 102];
  const BOW_LIGHT = [228, 150, 154];

  const STEM_DARK = [16, 38, 12];
  const STEM_MID = [56, 110, 34];
  const STEM_LIGHT = [122, 174, 72];
  const INNER_WINE = [104, 28, 42];

  const SPARKLE_CHARS = ["+", "*", "·", "✦"];

  // 5-knot tulip cup profiles: genuine slender spear-like CLOSED BUD -> full lush OPENED GOBLET!
  const TULIP_KNOTS = [0.0, 0.14, 0.42, 0.75, 1.0];
  const TULIP_CLOSED = [0.03, 0.11, 0.14, 0.09, 0.015];
  const TULIP_OPENED = [0.05, 0.30, 0.44, 0.40, 0.24];

  // Extended ~11.5s cinematic timing:
  // Act 3A: Closed slender buds rise into view (2.5s - 4.7s)
  const TULIP_RISE_START = [
    2.50, 2.65, 2.80, // Back crown trio (0..2)
    2.92, 3.05, 3.16, // Upper-middle trio (3..5)
    3.26, 3.36, 3.46, // Side flanking trio (6..8)
    3.54,             // Mid-front center (9)
    3.62, 3.72        // Front hero pair (10..11)
  ];

  // Act 3B: Slow, unmistakable 2-layer blooming (*mekar*) waves (4.5s - 8.8s)
  const TULIP_BLOOM_START = [
    4.50, 4.74, 4.98, // Back crown trio (0..2)
    5.28, 5.50, 5.72, // Upper-middle trio (3..5)
    5.96, 6.18, 6.38, // Side flanking trio (6..8)
    6.55,             // Mid-front center (9)
    6.72, 6.94        // Front hero pair (10..11)
  ];

  // Crisp 2x2 inner ASCII glyph bitmaps for mobile cellSize=3 (razor-sharp fine facets!)
  const GLYPHS_2X2 = [
    ["00", "00"], // ' '
    ["00", "01"], // '.'
    ["00", "10"], // ','
    ["01", "10"], // ':'
    ["10", "01"], // ';'
    ["00", "11"], // '-'
    ["11", "00"], // '='
    ["01", "11"], // '+'
    ["11", "10"], // '*'
    ["10", "11"], // '#'
    ["11", "01"], // '%'
    ["11", "11"]  // '@'
  ];

  // Crisp 3x3 inner ASCII micro-glyph bitmaps for desktop cellSize=4 diamond-art tiles
  const GLYPHS_3X3 = [
    ["000", "000", "000"], // ' '
    ["000", "000", "010"], // '.'
    ["000", "010", "100"], // ','
    ["010", "000", "010"], // ':'
    ["010", "000", "110"], // ';'
    ["000", "111", "000"], // '-'
    ["111", "000", "111"], // '='
    ["010", "111", "010"], // '+'
    ["101", "010", "101"], // '*'
    ["111", "101", "111"], // '#'
    ["101", "011", "110"], // '%'
    ["111", "111", "111"]  // '@'
  ];

  // Half-wing mosaic mask (columns go outward x=0..7 from body, rows top-to-bottom y=0..8)
  // '1' = base champagne-gold, '2' = warm blush-peach accent, '3' = pearl highlight, '4' = delicate dark-gold rim
  const WING_PATTERN = [
    "00044400",
    "00431140",
    "04113124",
    "41122214",
    "41221140",
    "04112400",
    "04213400",
    "00412400",
    "00044000"
  ];

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function easeOutCubic(t) {
    const u = 1 - clamp(t, 0, 1);
    return 1 - u * u * u;
  }

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function easeOutBack(t) {
    const x = clamp(t, 0, 1);
    const c1 = 1.35;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  }

  function evalKnots(values, s) {
    const x = clamp(s, 0, 1);
    const n = TULIP_KNOTS.length;
    let i = 0;
    while (i < n - 2 && x > TULIP_KNOTS[i + 1]) i++;
    const x0 = TULIP_KNOTS[i];
    const x1 = TULIP_KNOTS[i + 1];
    const t = (x - x0) / (x1 - x0 || 1);

    const p0 = values[Math.max(0, i - 1)];
    const p1 = values[i];
    const p2 = values[i + 1];
    const p3 = values[Math.min(n - 1, i + 2)];

    const t2 = t * t;
    const t3 = t2 * t;
    return 0.5 * (
      (2 * p1) +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3
    );
  }

  function normalize(x, y, z) {
    const l = Math.hypot(x, y, z) || 1;
    return [x / l, y / l, z / l];
  }

  function cross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function mixRgb(a, b, t) {
    const k = clamp(t, 0, 1);
    return [
      a[0] + (b[0] - a[0]) * k,
      a[1] + (b[1] - a[1]) * k,
      a[2] + (b[2] - a[2]) * k
    ];
  }

  function rotVec(v, rx, ry, rz) {
    let x = v[0];
    let y = v[1];
    let z = v[2];
    if (rx) {
      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const y1 = y * cx - z * sx;
      const z1 = y * sx + z * cx;
      y = y1;
      z = z1;
    }
    if (rz) {
      const cz = Math.cos(rz);
      const sz = Math.sin(rz);
      const x1 = x * cz - y * sz;
      const y1 = x * sz + y * cz;
      x = x1;
      y = y1;
    }
    if (ry) {
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const x1 = x * cy + z * sy;
      const z1 = -x * sy + z * cy;
      x = x1;
      z = z1;
    }
    return [x, y, z];
  }

  function buildGlyphAtlas(cellSize) {
    const inner = cellSize - 1;
    const src = inner === 2 ? GLYPHS_2X2 : GLYPHS_3X3;
    const srcSize = inner === 2 ? 2 : 3;
    const atlas = new Array(src.length);

    for (let g = 0; g < src.length; g++) {
      const mask = new Uint8Array(cellSize * cellSize);
      const rows = src[g];
      for (let py = 0; py < inner; py++) {
        const sy = Math.min(srcSize - 1, Math.floor((py / inner) * srcSize));
        const rowStr = rows[sy];
        for (let px = 0; px < inner; px++) {
          const sx = Math.min(srcSize - 1, Math.floor((px / inner) * srcSize));
          mask[py * cellSize + px] = rowStr.charCodeAt(sx) === 49 ? 1 : 0;
        }
      }
      atlas[g] = mask;
    }
    return atlas;
  }

  class PointBuilder {
    constructor() {
      this.x = [];
      this.y = [];
      this.z = [];
      this.cx = [];
      this.cy = [];
      this.cz = [];
      this.nx = [];
      this.ny = [];
      this.nz = [];
      this.r = [];
      this.g = [];
      this.b = [];
      this.group = [];
      this.mat = [];
      this.part = [];
      this.delay = [];
      this.param = [];
    }

    push(px, py, pz, cpx, cpy, cpz, nx, ny, nz, rgb, group, mat, part, delay, param) {
      this.x.push(px);
      this.y.push(py);
      this.z.push(pz);
      this.cx.push(cpx);
      this.cy.push(cpy);
      this.cz.push(cpz);
      this.nx.push(nx);
      this.ny.push(ny);
      this.nz.push(nz);
      this.r.push(clamp(rgb[0], 0, 255));
      this.g.push(clamp(rgb[1], 0, 255));
      this.b.push(clamp(rgb[2], 0, 255));
      this.group.push(group);
      this.mat.push(mat);
      this.part.push(part);
      this.delay.push(delay || 0);
      this.param.push(param || 0);
    }

    toTyped() {
      return {
        count: this.x.length,
        x: new Float32Array(this.x),
        y: new Float32Array(this.y),
        z: new Float32Array(this.z),
        cx: new Float32Array(this.cx),
        cy: new Float32Array(this.cy),
        cz: new Float32Array(this.cz),
        nx: new Float32Array(this.nx),
        ny: new Float32Array(this.ny),
        nz: new Float32Array(this.nz),
        r: new Float32Array(this.r),
        g: new Float32Array(this.g),
        b: new Float32Array(this.b),
        group: new Uint8Array(this.group),
        mat: new Uint8Array(this.mat),
        part: new Int16Array(this.part),
        delay: new Float32Array(this.delay),
        param: new Float32Array(this.param)
      };
    }
  }

  function buildBouquetGeometry() {
    const rng = mulberry32(20261222);
    const pb = new PointBuilder();
    const waistY = -0.46;

    const PART_WRAPPER = 1;
    const PART_LEAF = 2;
    const PART_BOW = 3;
    const PART_FILLER = 4;

    // 1. SLIM, TALL KRAFT-PAPER WRAPPER + RAISED V-COLLAR + BALANCED FLAT SHOULDERS
    function addWrapper() {
      const nThetaLow = 148;
      const nVLow = 50;
      for (let iv = 0; iv <= nVLow; iv++) {
        const v = iv / nVLow;
        const y = lerp(-1.00, waistY, v);
        const r = lerp(0.18, 0.125, v) + 0.052 * Math.sin(Math.pow(v, 0.75) * PI);
        for (let it = 0; it < nThetaLow; it++) {
          const theta = (it / nThetaLow) * TAU;
          const ct = Math.cos(theta);
          const st = Math.sin(theta);
          const pleat = 0.007 * Math.sin(theta * 10 + v * 0.6);
          const px = (r + pleat) * ct;
          const pz = (r + pleat) * st * 0.76;
          const n = normalize(ct, 0.10 - 0.16 * Math.cos(v * PI), st * 1.18);

          const weave = Math.sin(theta * 54) * Math.sin(v * 44);
          const foldShade = 0.11 * Math.sin(theta * 10 + v * 0.6);
          let col = mixRgb(WRAPPER_MID, WRAPPER_LIGHT, clamp(0.42 + weave * 0.10 + foldShade, 0, 1));
          if (weave < -0.35) col = mixRgb(col, WRAPPER_DARK, 0.14);
          col = mixRgb(col, WRAPPER_DARK, smoothstep(0.72, 1.0, v) * 0.56);
          col = mixRgb(col, WRAPPER_DARK, smoothstep(0.14, 0.0, v) * 0.24);

          const delay = Math.abs(v - 0.65) * 0.40;
          pb.push(
            px, y, pz,
            px * 0.68, lerp(waistY - 0.18, waistY, v), pz * 0.68,
            n[0], n[1], n[2],
            col, GROUP_WRAPPER, MAT_WRAPPER, PART_WRAPPER, delay, v
          );
        }
      }

      // Broad symmetric flat-topped trapezoid back collar
      const nBackX = 132;
      const nBackY = 72;
      for (let iy = 0; iy <= nBackY; iy++) {
        const v = iy / nBackY;
        const y = lerp(waistY, 0.57, v);
        const halfW = lerp(0.135, 1.03, Math.pow(v, 0.85));
        for (let ix = 0; ix <= nBackX; ix++) {
          const u = -1 + (2 * ix) / nBackX;
          const x = u * halfW;
          const z = -0.26 - 0.10 * (1 - u * u) * v;
          const n = normalize(u * 0.28, 0.20, 0.94);

          const weave = Math.sin(u * 60) * Math.sin(v * 54);
          const pleat = 0.08 * Math.sin(u * 14);
          const isTopEdge = v > 0.965;
          const isSideEdge = Math.abs(u) > 0.965;

          let col = mixRgb(WRAPPER_MID, WRAPPER_LIGHT, clamp(0.46 + weave * 0.10 + pleat, 0, 1));
          if (Math.abs(u) > 0.72) {
            col = mixRgb(col, WRAPPER_LIGHT, 0.28);
          } else if (y > -0.22 && y < 0.25 && Math.abs(u) < 0.42) {
            col = mixRgb(col, [22, 16, 12], 0.74 * (1 - Math.abs(u) / 0.42));
          } else {
            col = mixRgb(col, WRAPPER_DARK, 0.40 * (1 - Math.abs(u) * 0.7));
          }
          if (isTopEdge || isSideEdge) {
            col = mixRgb(col, WRAPPER_LIGHT, 0.44);
          }
          const delay = v * 0.48 + Math.abs(u) * 0.14;
          pb.push(
            x, y, z,
            x * 0.35, lerp(waistY, waistY + 0.26, v), z * 0.65,
            n[0], n[1], n[2],
            col, GROUP_WRAPPER, MAT_WRAPPER, PART_WRAPPER, delay, v
          );
        }
      }

      // Raised slim front woven kraft neck between pink bow and green V-window
      const nNeckU = 74;
      const nNeckV = 34;
      for (let iv = 0; iv <= nNeckV; iv++) {
        const v = iv / nNeckV;
        for (let iu = 0; iu <= nNeckU; iu++) {
          const u = -1 + (2 * iu) / nNeckU;
          const rimY = lerp(-0.14, 0.02, Math.abs(u));
          const y = lerp(waistY, rimY, v);
          const hFrac = clamp((y - waistY) / 1.01, 0, 1);
          const r = 0.125 + Math.pow(hFrac, 0.88) * 0.78;
          const theta = lerp(PI * 0.18, PI * 0.82, (u + 1) * 0.5);
          const px = r * Math.cos(theta) * 0.86;
          const pz = r * Math.sin(theta) * 0.56 + 0.08;
          const n = normalize(Math.cos(theta) * 0.55, 0.18, 0.86);

          const weave = Math.sin(u * 40) * Math.sin(v * 34);
          const diagPleat = 0.14 * Math.sin(u * 14 + v * 1.8) + 0.08 * Math.sin(v * 24);
          const isTopV = v > 0.94;
          let col = mixRgb(WRAPPER_MID, WRAPPER_LIGHT, clamp(0.42 + weave * 0.10 + diagPleat + (isTopV ? 0.34 : 0), 0, 1));
          if (weave < -0.35 || diagPleat < -0.10) col = mixRgb(col, WRAPPER_DARK, 0.18);
          col = mixRgb(col, WRAPPER_DARK, smoothstep(0.24, 0.0, v) * 0.48);
          pb.push(
            px, y, pz,
            px * 0.5, waistY, pz * 0.5,
            n[0], n[1], n[2],
            col, GROUP_WRAPPER, MAT_WRAPPER, PART_WRAPPER, 0.12 + v * 0.24, v
          );
        }
      }

      // Slim overlapping front diagonal V-fold florist sheets
      const sheets = [
        { side: -1, zBias: 0.032 },
        { side: 1, zBias: 0.044 }
      ];
      for (const sh of sheets) {
        const nu = 68;
        const nv = 62;
        for (let iu = 0; iu <= nu; iu++) {
          const u = iu / nu;
          const topY = lerp(-0.14, 0.57, Math.pow(u, 0.85));
          for (let iv = 0; iv <= nv; iv++) {
            const v = iv / nv;
            const y = lerp(waistY, topY, v);
            const hFrac = clamp((y - waistY) / 1.03, 0, 1);

            const outerX = sh.side * lerp(0.135, 1.03, Math.pow(hFrac, 0.85));
            const innerX = sh.side * lerp(0.05, 0.30, Math.pow(hFrac, 0.95));
            const x = lerp(innerX, outerX, u);

            const z = lerp(0.18 + sh.zBias, -0.26, Math.pow(u, 1.35)) + 0.025 * Math.sin(u * PI) * v;
            const n = normalize(sh.side * (0.28 + 0.65 * u), 0.16, 0.90 - 0.55 * u);

            const weave = Math.sin(u * 48 + v * 6) * Math.sin(v * 52);
            const foldLine = 0.14 * Math.sin(u * 14 + v * 1.8) + 0.08 * Math.sin(v * 24);
            const isVRim = v > 0.955;

            let col = mixRgb(WRAPPER_MID, WRAPPER_LIGHT, clamp(0.42 + weave * 0.10 + foldLine, 0, 1));
            if (weave < -0.35 || foldLine < -0.10) col = mixRgb(col, WRAPPER_DARK, 0.18);
            if (isVRim) {
              col = mixRgb(col, WRAPPER_LIGHT, 0.46);
            }
            col = mixRgb(col, WRAPPER_DARK, smoothstep(0.20, 0.0, v) * 0.50);

            const delay = 0.16 + v * 0.38 + u * 0.12;
            pb.push(
              x, y, z,
              x * 0.38, lerp(waistY, waistY + 0.24, v), z * 0.55,
              n[0], n[1], n[2],
              col, GROUP_WRAPPER, MAT_WRAPPER, PART_WRAPPER, delay, v
            );
          }
        }
      }
    }

    // 2. INDIVIDUAL CYLINDRICAL FOREST-GREEN STEMS
    function addTube(points, radiusStart, radiusEnd, radialSegs, colDark, colMid, colLight, partId, baseDelay) {
      const nSeg = points.length - 1;
      for (let i = 0; i <= nSeg; i++) {
        const t = i / nSeg;
        const p = points[i];
        const prev = points[Math.max(0, i - 1)];
        const next = points[Math.min(nSeg, i + 1)];
        const tan = normalize(next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]);
        const upRef = Math.abs(tan[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0];
        let side1 = cross(tan, upRef);
        side1 = normalize(side1[0], side1[1], side1[2]);
        const side2 = cross(tan, side1);

        const r = lerp(radiusStart, radiusEnd, t);
        for (let j = 0; j < radialSegs; j++) {
          const ang = (j / radialSegs) * TAU;
          const ca = Math.cos(ang);
          const sa = Math.sin(ang);
          const nx = side1[0] * ca + side2[0] * sa;
          const ny = side1[1] * ca + side2[1] * sa;
          const nz = side1[2] * ca + side2[2] * sa;
          const px = p[0] + nx * r;
          const py = p[1] + ny * r;
          const pz = p[2] + nz * r;

          const cylTone = clamp(0.45 - nx * 0.48 + t * 0.14, 0, 1);
          const col = mixRgb(colDark, mixRgb(colMid, colLight, smoothstep(0.45, 1.0, cylTone)), smoothstep(0.0, 0.72, cylTone));
          pb.push(
            px, py, pz,
            points[0][0], points[0][1], points[0][2],
            nx, ny, nz,
            col, GROUP_STEM, MAT_STEM, partId, baseDelay + t * 0.42, t
          );
        }
      }
    }

    // 3. NATURAL TWO-SIDED 6-PETAL OVOID TULIP (TRUE SLENDER BUD -> 2-LAYER BLOOMING!)
    function addTulip(spec, idx) {
      const { x, y, z, rx, ry, rz, scale, loose } = spec;
      const partId = 10 + idx;
      const stemPartId = 30 + idx;
      const H = 0.46 * scale;
      const W = 0.43 * scale;

      const fanSpread = clamp(x * 0.24, -0.14, 0.14);
      const stemBase = [fanSpread, -0.22, 0.04 + (idx % 3) * 0.015];
      const stemMid = [x * 0.52 + (rng() - 0.5) * 0.02, lerp(-0.20, y, 0.52), 0.11 + z * 0.36];
      const stemTop = [x, y + 0.015, z];
      const stemPts = [];
      const nStem = 34;
      for (let i = 0; i <= nStem; i++) {
        const t = i / nStem;
        const mt = 1 - t;
        stemPts.push([
          mt * mt * stemBase[0] + 2 * mt * t * stemMid[0] + t * t * stemTop[0],
          mt * mt * stemBase[1] + 2 * mt * t * stemMid[1] + t * t * stemTop[1],
          mt * mt * stemBase[2] + 2 * mt * t * stemMid[2] + t * t * stemTop[2]
        ]);
      }
      addTube(stemPts, 0.023 * scale, 0.027 * scale, 14, STEM_DARK, STEM_MID, STEM_LIGHT, stemPartId, (idx / 12) * 0.55);

      function evalPetal(s, u, petalAngle, outer, openAmount, tall, lean, wave) {
        const outline =
          Math.pow(Math.sin(PI * (0.15 + 0.62 * s)), 0.65) *
          Math.pow(Math.max(0.001, 1 - Math.pow(s, 6)), 0.55);
        const angle = petalAngle + (69 * PI / 180) * outline * u;

        const rClosed = evalKnots(TULIP_CLOSED, s) * W;
        const rOpened = evalKnots(TULIP_OPENED, s) * W;
        let r = lerp(rClosed, rOpened, openAmount * loose);

        r *= (outer ? 1.07 : 0.90) + 0.05 * u - 0.07 * u * u;
        const flare = openAmount * loose;
        r += lean * flare * s * s + 0.016 * Math.exp(-Math.pow(u / 0.11, 2)) * Math.sin(PI * s) * scale;
        r += 0.008 * Math.cos(u * 10) * Math.sin(PI * s) * scale;
        r += (0.010 * Math.sin(5 * u + wave) * Math.abs(u) + 0.032 * flare * (1 - u * u)) * Math.pow(s, 5) * scale;

        const py = H * tall * s * (outer ? 1.0 : 1.04) - 0.026 * flare * Math.pow(s, 6) * scale;
        return [r * Math.cos(angle), py, r * Math.sin(angle)];
      }

      for (let petal = 0; petal < 6; petal++) {
        const outer = petal % 2 === 0;
        const turn = (rng() - 0.5) * 0.14;
        const tall = 0.93 + rng() * 0.12;
        const lean = -0.01 + rng() * 0.04;
        const wave = rng() * TAU;
        const petalAngle = (TAU * petal) / 6 + turn + idx * 0.43;

        const ns = outer ? 40 : 34;
        const nu = outer ? 30 : 26;

        const drops = [];
        if (outer) {
          const nDrops = 1 + (rng() > 0.45 ? 1 : 0);
          for (let d = 0; d < nDrops; d++) {
            drops.push({
              s: 0.30 + rng() * 0.46,
              u: (rng() - 0.5) * 1.15,
              size: 0.024 + rng() * 0.012
            });
          }
        }

        const eps = 0.03;
        for (let is = 0; is <= ns; is++) {
          const s = is / ns;
          for (let iu = 0; iu <= nu; iu++) {
            const u = -1 + (2 * iu) / nu;

            const pOpenLocal = evalPetal(s, u, petalAngle, outer, 1.0, tall, lean, wave);
            // Closed bud stands more slender & upright before unfurling!
            const pClosedLocal = evalPetal(s, u, petalAngle, outer, 0.0, tall * 0.96, 0, wave);

            const ps = evalPetal(Math.min(1, s + eps), u, petalAngle, outer, 1.0, tall, lean, wave);
            const pu = evalPetal(s, Math.min(1, u + eps), petalAngle, outer, 1.0, tall, lean, wave);
            const dsVec = [ps[0] - pOpenLocal[0], ps[1] - pOpenLocal[1], ps[2] - pOpenLocal[2]];
            const duVec = [pu[0] - pOpenLocal[0], pu[1] - pOpenLocal[1], pu[2] - pOpenLocal[2]];
            let nLocal = cross(dsVec, duVec);
            if (nLocal[0] * pOpenLocal[0] + nLocal[2] * pOpenLocal[2] < 0) {
              nLocal = [-nLocal[0], -nLocal[1], -nLocal[2]];
            }
            nLocal = normalize(nLocal[0], nLocal[1], nLocal[2]);

            const pOpen = rotVec(pOpenLocal, rx, ry, rz);
            const pClosed = rotVec(pClosedLocal, rx * 0.35, ry, rz * 0.42);
            const nWorld = rotVec(nLocal, rx, ry, rz);

            const border =
              0.70 +
              0.07 * Math.sin(17 * s + wave) +
              0.05 * Math.sin(31 * s + wave) * (u >= 0 ? 1 : -1);
            const flame = smoothstep(border + 0.20, border - 0.22, Math.abs(u));
            let col = mixRgb(PETAL_PALE, PETAL_PINK, flame * (0.64 + 0.36 * smoothstep(0.06, 0.42, s)));

            const heart = Math.exp(-Math.pow(u / 0.32, 2)) * smoothstep(0.88, 0.35, s);
            const deepZone = smoothstep(0.32, 0.02, s);
            col = mixRgb(col, PETAL_DEEP, clamp(0.34 * flame + 0.30 * deepZone + 0.16 * heart, 0, 0.62));

            const vein = Math.pow(0.5 + 0.5 * Math.cos(u * 14 * (1 - 0.2 * s) + 0.5 * Math.sin(5 * s + wave)), 3);
            col = mixRgb(col, PETAL_DEEP, 0.24 * vein * flame);

            const midrib = 0.36 * Math.exp(-Math.pow(u / 0.09, 2)) * smoothstep(0.95, 0.45, s) * smoothstep(0.10, 0.28, s);
            const belly = outer ? 0.16 * Math.sin(PI * clamp((s - 0.15) / 0.72, 0, 1)) * (1 - Math.abs(u) * 0.5) : 0;
            col = mixRgb(col, PETAL_PALE, clamp(midrib + belly, 0, 0.62));

            col = mixRgb(col, PETAL_PALE, smoothstep(0.82, 1.0, s) * (outer ? 0.54 : 0.36));
            col = mixRgb(col, PETAL_BASE, 0.80 * smoothstep(0.22, 0.02, s));

            const edgeShade = smoothstep(0.82, 1.0, Math.abs(u)) * 0.14;
            col = [col[0] * (1 - edgeShade), col[1] * (1 - edgeShade), col[2] * (1 - edgeShade)];

            if (!outer) {
              const innerDim = 0.84 - 0.34 * smoothstep(0.35, 0.95, Math.abs(u)) * smoothstep(0.98, 0.66, s);
              col = [col[0] * innerDim, col[1] * innerDim, col[2] * innerDim];
            }

            let mat = MAT_PETAL;
            for (const drop of drops) {
              const ds = (s - drop.s) * 0.50;
              const du = (u - drop.u) * 0.42;
              const dShadow = Math.exp(-((ds + 0.9 * drop.size) ** 2 + du ** 2) / (drop.size ** 2));
              const dGlint = Math.exp(-(ds ** 2 + du ** 2) / ((0.68 * drop.size) ** 2));
              if (dShadow > 0.18) {
                const sm = 1.0 - 0.22 * dShadow;
                col = [col[0] * sm, col[1] * sm, col[2] * sm];
              }
              if (dGlint > 0.52) {
                col = mixRgb(col, [255, 232, 234], 0.55 * dGlint);
                mat = MAT_DEW;
              }
            }

            // Encode outer vs inner petal in param: outer = s (0..1), inner = s + 2.0 (2..3)
            pb.push(
              x + pOpen[0], y + pOpen[1], z + pOpen[2],
              x + pClosed[0], y + pClosed[1], z + pClosed[2],
              nWorld[0], nWorld[1], nWorld[2],
              col, GROUP_TULIP, mat, partId, idx, outer ? s : s + 2.0
            );
          }
        }
      }
    }

    // 4. NATURAL ASYMMETRIC 12-TULIP COMPOSITION
    const tulipSpecs = [
      // Wave 1: Back crown
      { x: -0.34, y: 0.59, z: -0.14, rx: 0.22, ry: 0.12,  rz: 0.14,  scale: 1.00, loose: 0.62 },
      { x: -0.05, y: 0.72, z: -0.18, rx: 0.20, ry: -0.05, rz: 0.04,  scale: 1.02, loose: 0.58 },
      { x: 0.40,  y: 0.57, z: -0.14, rx: 0.24, ry: -0.16, rz: -0.24, scale: 0.98, loose: 0.64 },

      // Wave 2: Upper-middle
      { x: -0.18, y: 0.44, z: 0.04,  rx: 0.26, ry: 0.08,  rz: 0.06,  scale: 1.04, loose: 0.64 },
      { x: 0.23,  y: 0.45, z: 0.00,  rx: 0.28, ry: -0.12, rz: -0.16, scale: 1.02, loose: 0.62 },
      { x: 0.55,  y: 0.40, z: -0.02, rx: 0.28, ry: -0.22, rz: -0.44, scale: 0.96, loose: 0.66 },

      // Wave 3: Side flanking blooms
      { x: -0.60, y: 0.31, z: 0.02,  rx: 0.28, ry: 0.24,  rz: 0.24,  scale: 0.94, loose: 0.62 },
      { x: -0.44, y: 0.18, z: 0.16,  rx: 0.30, ry: 0.16,  rz: 0.16,  scale: 1.02, loose: 0.62 },
      { x: 0.51,  y: 0.21, z: 0.14,  rx: 0.32, ry: -0.22, rz: -0.38, scale: 1.02, loose: 0.64 },

      // Wave 4: Center-mid + Front hero pair
      { x: 0.09,  y: 0.23, z: 0.20,  rx: 0.30, ry: -0.06, rz: -0.06, scale: 1.02, loose: 0.60 },
      { x: -0.18, y: 0.05, z: 0.32,  rx: 0.32, ry: 0.10,  rz: 0.10,  scale: 1.12, loose: 0.60 },
      { x: 0.31,  y: 0.04, z: 0.30,  rx: 0.34, ry: -0.16, rz: -0.26, scale: 1.08, loose: 0.62 }
    ];

    tulipSpecs.forEach((spec, idx) => addTulip(spec, idx));

    // 5. BROAD POINTED FOREST-GREEN LEAVES BEHIND & ALONG OUTER FLANKS
    const leafSpecs = [
      { bx: -0.16, bz: -0.06, angle: 2.38, tilt: 0.44, len: 0.86, wid: 0.090 },
      { bx: 0.16,  bz: -0.06, angle: 0.78, tilt: 0.44, len: 0.86, wid: 0.090 },
      { bx: -0.20, bz: -0.10, angle: 2.66, tilt: 0.48, len: 0.90, wid: 0.088 },
      { bx: 0.20,  bz: -0.10, angle: 0.48, tilt: 0.48, len: 0.88, wid: 0.088 },
      { bx: -0.08, bz: -0.12, angle: 1.98, tilt: 0.36, len: 0.80, wid: 0.080 },
      { bx: 0.08,  bz: -0.12, angle: 1.18, tilt: 0.36, len: 0.78, wid: 0.080 }
    ];

    for (const l of leafSpecs) {
      const ca = Math.cos(l.angle);
      const sa = Math.sin(l.angle);
      const ns = 30;
      const nu = 12;
      for (let is = 0; is <= ns; is++) {
        const s = is / ns;
        const w = l.wid * Math.sin(Math.pow(s, 0.72) * PI) * (1 - 0.15 * s);
        const outDist = l.len * Math.sin(l.tilt) * Math.pow(s, 1.15);
        const upDist = l.len * Math.cos(l.tilt) * s - 0.09 * s * s;
        for (let iu = 0; iu <= nu; iu++) {
          const u = -1 + (2 * iu) / nu;
          const cup = 0.015 * u * u;
          const lx = l.bx + ca * outDist - sa * (u * w);
          const ly = waistY + 0.14 + upDist + cup;
          const lz = l.bz + sa * outDist * 0.35 + ca * (u * w) * 0.35;
          const n = normalize(ca * 0.35 - sa * u * 0.32, 0.52, 0.72);
          const col = mixRgb(STEM_DARK, mixRgb(STEM_MID, STEM_LIGHT, s * 0.6 + (1 - Math.abs(u)) * 0.25), 0.26 + 0.70 * s);
          pb.push(lx, ly, lz, l.bx * 0.4, waistY, l.bz * 0.4, n[0], n[1], n[2], col, GROUP_LEAF, MAT_STEM, PART_LEAF, 0.1 + s * 0.45, s);
        }
      }
    }

    // 6. ASYMMETRIC GOLDEN-CREAM & SAGE-GREEN FILLER FLORETS
    const fillerPos = [
      [-0.22, 0.62, -0.02], [0.18, 0.60, -0.04],
      [-0.08, 0.54, 0.10],  [0.10, 0.50, 0.12],
      [-0.38, 0.38, 0.14],  [0.42, 0.36, 0.12],
      [-0.04, 0.34, 0.24],  [0.24, 0.30, 0.22],
      [-0.42, 0.50, 0.02],  [0.44, 0.48, 0.00],
      [0.06, 0.12, 0.26],   [-0.16, 0.70, -0.10]
    ];
    for (let fi = 0; fi < fillerPos.length; fi++) {
      const fp = fillerPos[fi];
      for (let b = 0; b < 8; b++) {
        const ox = (rng() - 0.5) * 0.095;
        const oy = (rng() - 0.5) * 0.095;
        const oz = (rng() - 0.5) * 0.045;
        const col = rng() > 0.38 ? [220, 208, 134] : [132, 168, 82];
        for (let k = 0; k < 14; k++) {
          const rx = (rng() - 0.5) * 0.024;
          const ry = (rng() - 0.5) * 0.024;
          const rz = (rng() - 0.5) * 0.020;
          pb.push(
            fp[0] + ox + rx, fp[1] + oy + ry, fp[2] + oz + rz,
            fp[0] * 0.4, waistY + 0.45, 0.05,
            0.2, 0.6, 0.78,
            col, GROUP_FILLER, MAT_FILLER, PART_FILLER, (fi / fillerPos.length) * 0.7, 0
          );
        }
      }
    }

    // 7. MATTE DUSTY-ROSE SATIN RIBBON BOW
    function addBow() {
      const bowY = waistY;

      const nBandU = 112;
      const nBandV = 14;
      for (let iu = 0; iu < nBandU; iu++) {
        const uFrac = iu / nBandU;
        const theta = (uFrac * TAU) - PI * 0.5;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        for (let iv = 0; iv <= nBandV; iv++) {
          const v = -1 + (2 * iv) / nBandV;
          const px = 0.138 * ct;
          const py = bowY + v * 0.034;
          const pz = 0.108 * st;
          const n = normalize(ct, v * 0.22, st * 1.25);
          const col = mixRgb(BOW_DARK, mixRgb(BOW_MID, BOW_LIGHT, 1 - Math.abs(v) * 0.52), 0.48 + 0.52 * Math.max(0, st));
          pb.push(px, py, pz, px * 1.15, bowY, pz * 1.15, n[0], n[1], n[2], col, GROUP_BOW, MAT_BOW, PART_BOW, BOW_BAND, uFrac);
        }
      }

      const nKU = 30;
      const nKV = 22;
      for (let iu = 0; iu <= nKU; iu++) {
        const u = -1 + (2 * iu) / nKU;
        for (let iv = 0; iv <= nKV; iv++) {
          const v = -1 + (2 * iv) / nKV;
          const bulge = Math.cos(u * PI * 0.48) * Math.cos(v * PI * 0.48);
          const px = u * 0.050;
          const py = bowY + v * 0.046;
          const pz = 0.108 + bulge * 0.044;
          const n = normalize(u * 0.65, v * 0.62, 0.94);
          const col = mixRgb(BOW_DARK, mixRgb(BOW_MID, BOW_LIGHT, bulge), 0.46 + 0.54 * bulge);
          pb.push(px, py, pz, 0, bowY, 0.12, n[0], n[1], n[2], col, GROUP_BOW, MAT_BOW, PART_BOW, BOW_KNOT, bulge);
        }
      }

      for (const side of [-1, 1]) {
        const nLU = 104;
        const nLV = 22;
        for (let iu = 0; iu <= nLU; iu++) {
          const t = iu / nLU;
          const phi = t * TAU;
          const arch = 0.5 - 0.5 * Math.cos(phi);
          const loopX = side * (0.038 + 0.275 * arch);
          const loopY = bowY + 0.006 + 0.102 * Math.sin(phi) * Math.pow(Math.sin(t * PI), 0.34);
          const loopZ = 0.132 + 0.044 * arch + 0.016 * Math.sin(phi);

          for (let iv = 0; iv <= nLV; iv++) {
            const v = -1 + (2 * iv) / nLV;
            const ribbonH = lerp(0.022, 0.042, arch);
            const px = loopX + side * v * 0.008;
            const py = loopY + v * ribbonH;
            const pz = loopZ + Math.cos(v * PI * 0.5) * 0.022 * (0.65 + 0.35 * arch);

            const isFront = Math.sin(phi) >= -0.12;
            const n = normalize(side * 0.22, v * 0.52 + Math.cos(phi) * 0.26, isFront ? 0.96 : 0.62);
            const sheen = 0.5 + 0.5 * Math.cos(v * 1.4 - t * 2.0) * (0.4 + 0.6 * arch);
            let col = mixRgb(BOW_DARK, mixRgb(BOW_MID, BOW_LIGHT, sheen), isFront ? 0.52 + 0.48 * arch : 0.34);
            const pinchAo = smoothstep(0.22, 0.0, arch) * 0.36;
            col = mixRgb(col, BOW_DARK, pinchAo);
            if (Math.abs(v) > 0.80) col = mixRgb(col, BOW_LIGHT, 0.20);
            pb.push(px, py, pz, side * 0.036, bowY, 0.135, n[0], n[1], n[2], col, GROUP_BOW, MAT_BOW, PART_BOW, BOW_LOOP, t);
          }
        }
      }

      const tailSpecs = [
        { side: -1, spread: 0.26, len: 0.64, waveAmp: 0.036, waveFreq: 1.45 },
        { side: 1,  spread: 0.29, len: 0.67, waveAmp: 0.028, waveFreq: 1.25 }
      ];
      for (const ts of tailSpecs) {
        const nTU = 94;
        const nTV = 20;
        for (let iu = 0; iu <= nTU; iu++) {
          const t = iu / nTU;
          const cx = ts.side * (0.044 + ts.spread * Math.pow(t, 0.92) + ts.waveAmp * Math.sin(t * PI * ts.waveFreq));
          const cy = bowY - 0.03 - t * ts.len;
          const cz = 0.175 + 0.052 * Math.sin(t * PI);
          const halfW = lerp(0.022, 0.040, Math.pow(t, 0.62));

          for (let iv = 0; iv <= nTV; iv++) {
            const v = -1 + (2 * iv) / nTV;
            const slantCut = t > 0.88 ? (t - 0.88) * v * ts.side * 0.24 : 0;
            const px = cx + v * halfW;
            const py = cy + slantCut;
            const pz = cz + Math.cos(v * PI * 0.5) * 0.015;
            const n = normalize(ts.side * 0.18 + v * 0.34, 0.12, 0.94);
            const ripple = 0.5 + 0.5 * Math.sin(t * 6.5 + ts.side);
            let col = mixRgb(BOW_DARK, mixRgb(BOW_MID, BOW_LIGHT, ripple * 0.60 + (1 - Math.abs(v)) * 0.40), 0.56 + 0.44 * (1 - t * 0.18));
            if (Math.abs(v) > 0.82) col = mixRgb(col, BOW_LIGHT, 0.20);
            pb.push(px, py, pz, ts.side * 0.04, bowY - 0.02, 0.16, n[0], n[1], n[2], col, GROUP_BOW, MAT_BOW, PART_BOW, BOW_TAIL, t);
          }
        }
      }
    }

    addWrapper();
    addBow();

    return pb.toTyped();
  }

  class AsciiBouquetEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d", { alpha: false });
      this.geometry = buildBouquetGeometry();

      this.gridCanvas = document.createElement("canvas");
      this.gridCtx = this.gridCanvas.getContext("2d", { alpha: true });
      this.imageData = null;
      this.pixels = null;

      this.mode = "ambient";
      this.rafId = null;
      this.lastTime = 0;
      this.elapsed = 0;
      this.bloomTime = 0;

      this.width = 0;
      this.height = 0;
      this.dpr = 1;
      this.cellSize = 4;
      this.cols = 0;
      this.rows = 0;
      this.glyphAtlas = [];

      this.zBuf = new Float32Array(0);
      this.rBuf = new Float32Array(0);
      this.gBuf = new Float32Array(0);
      this.bBuf = new Float32Array(0);
      this.lumBuf = new Float32Array(0);
      this.matBuf = new Uint8Array(0);
      this.partBuf = new Int16Array(0);

      // Pointer drag vs tap-to-summon tracking
      this.dragActive = false;
      this.ptrDownX = 0;
      this.ptrDownY = 0;
      this.lastPtrX = 0;
      this.lastPtrY = 0;
      this.ptrMovedDist = 0;
      this.targetYaw = 0;
      this.targetPitch = 0;
      this.currentYaw = 0;
      this.currentPitch = 0;
      this.hoverYaw = 0;
      this.hoverPitch = 0;

      this.petals = [];
      this.vortexShards = [];
      this.sparkles = [];
      this.burstSparkles = [];
      this.dissolveEmbers = [];
      this.butterflies = [];
      this.butterflyTrail = [];
      this.tapEffects = [];
      this.windPetals = [];
      this.lastWindGust = 0;

      this.initParticles();
      this.initButterflies();

      this.resize = this.resize.bind(this);
      this.tick = this.tick.bind(this);
      this.bindEvents();
      this.resize();
    }

    initParticles() {
      const rng = mulberry32(99173);
      const shapes = [
        [
          [0, 0], [1, 0], [2, 0],
          [0, 1], [1, 1], [2, 1],
          [1, 2]
        ],
        [
          [1, 0], [2, 0],
          [0, 1], [1, 1], [2, 1],
          [0, 2], [1, 2]
        ],
        [
          [0, 0], [1, 0], [2, 0],
          [0, 1], [1, 1]
        ],
        [
          [0, 0], [1, 0],
          [0, 1], [1, 1]
        ]
      ];

      for (let i = 0; i < 24; i++) {
        this.petals.push({
          x: rng(),
          y: rng(),
          vy: 0.007 + rng() * 0.013,
          phase: rng() * TAU,
          sway: 0.008 + rng() * 0.014,
          shape: shapes[Math.floor(rng() * shapes.length)],
          tone: rng()
        });
      }

      // Swirling pink shard vortex aligned to extended ~11.5s bloom timeline (2.0s - 8.2s)
      for (let i = 0; i < 48; i++) {
        const wave = i % 12;
        const startTime = TULIP_BLOOM_START[wave] - 1.35 + rng() * 0.45;
        this.vortexShards.push({
          angle0: rng() * TAU,
          radius0: 0.28 + rng() * 0.30,
          spin: (rng() > 0.5 ? 1 : -1) * (2.6 + rng() * 1.9),
          tx: 0.5 + (rng() - 0.5) * 0.20,
          ty: 0.32 + (rng() - 0.5) * 0.16,
          start: Math.max(0.25, startTime),
          dur: 1.35 + rng() * 0.65,
          shape: shapes[Math.floor(rng() * shapes.length)],
          tone: rng()
        });
      }

      for (let i = 0; i < 42; i++) {
        this.sparkles.push({
          x: rng(),
          y: rng(),
          phase: rng() * TAU,
          speed: 0.75 + rng() * 1.65,
          ch: SPARKLE_CHARS[Math.floor(rng() * SPARKLE_CHARS.length)],
          alpha: 0.24 + rng() * 0.68
        });
      }

      // Dramatic soft sparkle burst around ribbon tying ceremony (9.8s..11.8s)
      for (let i = 0; i < 22; i++) {
        const ang = (i / 22) * TAU + (rng() - 0.5) * 0.2;
        this.burstSparkles.push({
          ang,
          dist: 0.11 + rng() * 0.14,
          delay: 9.75 + rng() * 0.85,
          dur: 1.2 + rng() * 0.65,
          ch: SPARKLE_CHARS[i % 2 === 0 ? 3 : 0]
        });
      }
    }

    initButterflies() {
      // 4 luminous champagne-gold, pearl-cream & blush-peach ASCII/diamond-art butterflies
      const configs = [
        {
          // Hero butterfly that occasionally glides close to the front tulip rims
          spawn: 9.2,
          freqX: 0.42, freqY: 0.64, freqZ: 0.31,
          ampX: 0.26, ampY: 0.22,
          baseX: 0.50, baseY: 0.32,
          phase: 0.2,
          flapSpeed: 8.6,
          scale: 1.12,
          palette: {
            base: [255, 224, 162],   // champagne-gold
            accent: [252, 178, 182], // blush-peach
            pearl: [255, 246, 232],  // pearl-cream
            rim: [178, 118, 72]      // warm bronze-gold edge
          },
          hoverTulip: true
        },
        {
          spawn: 9.8,
          freqX: 0.36, freqY: 0.52, freqZ: 0.27,
          ampX: 0.34, ampY: 0.25,
          baseX: 0.48, baseY: 0.30,
          phase: 2.1,
          flapSpeed: 9.4,
          scale: 0.94,
          palette: {
            base: [252, 198, 188],
            accent: [255, 228, 174],
            pearl: [255, 244, 236],
            rim: [168, 102, 86]
          },
          hoverTulip: false
        },
        {
          spawn: 10.5,
          freqX: 0.48, freqY: 0.39, freqZ: 0.35,
          ampX: 0.36, ampY: 0.20,
          baseX: 0.52, baseY: 0.38,
          phase: 4.0,
          flapSpeed: 10.2,
          scale: 0.86,
          palette: {
            base: [255, 234, 192],
            accent: [246, 176, 184],
            pearl: [255, 248, 240],
            rim: [162, 112, 74]
          },
          hoverTulip: false
        },
        {
          spawn: 11.2,
          freqX: 0.33, freqY: 0.58, freqZ: 0.29,
          ampX: 0.30, ampY: 0.28,
          baseX: 0.50, baseY: 0.28,
          phase: 5.2,
          flapSpeed: 8.9,
          scale: 0.98,
          palette: {
            base: [252, 186, 184],
            accent: [255, 220, 158],
            pearl: [255, 244, 234],
            rim: [164, 96, 86]
          },
          hoverTulip: false
        }
      ];

      this.butterflies = configs.map((c, idx) => ({
        ...c,
        id: idx,
        x: 0.12 + idx * 0.04,
        y: 0.08 + idx * 0.03,
        z: 0.4,
        vx: 0,
        vy: 0,
        angle: -0.25,
        flapPhase: idx * 1.7,
        trailTimer: 0,
        summonTarget: null,
        summonTimer: 0
      }));
    }

    resetButterflies() {
      this.butterflyTrail = [];
      this.tapEffects = [];
      this.windPetals = [];
      this.lastWindGust = 0;
      this.butterflies.forEach((b, idx) => {
        b.x = 0.10 + idx * 0.04;
        b.y = 0.06 + idx * 0.03;
        b.z = 0.35;
        b.summonTarget = null;
        b.summonTimer = 0;
        b.trailTimer = 0;
      });
    }

    triggerLetterDissolve() {
      const rng = mulberry32((Date.now() & 0xffffff) || 4242);
      const shapes = [
        [[0, 0], [1, 0], [0, 1], [1, 1]],
        [[1, 0], [0, 1], [1, 1], [2, 1]],
        [[0, 0], [1, 0], [2, 0], [1, 1]]
      ];
      this.dissolveEmbers = [];
      for (let i = 0; i < 28; i++) {
        this.dissolveEmbers.push({
          x: 0.5 + (rng() - 0.5) * 0.34,
          y: 0.52 + (rng() - 0.5) * 0.28,
          vx: (rng() - 0.5) * 0.06,
          vy: -(0.11 + rng() * 0.17),
          t: 0,
          dur: 1.25 + rng() * 0.65,
          shape: shapes[i % shapes.length],
          tone: rng()
        });
      }
    }

    handleTap(clientX, clientY) {
      if (this.mode !== "bouquet" || this.bloomTime < 2.0) return;
      const nx = clamp(clientX / (this.width || 1), 0.06, 0.94);
      const ny = clamp(clientY / (this.height || 1), 0.08, 0.88);

      // Spawn golden ASCII sparkle ripple + 4 tiny pink petals at tap point
      const rng = mulberry32((Math.floor(clientX * 13 + clientY * 31 + this.elapsed * 1000)) & 0xffffff);
      const sparkles = [];
      for (let i = 0; i < 12; i++) {
        const ang = (i / 12) * TAU + (rng() - 0.5) * 0.25;
        sparkles.push({
          ang,
          speed: 28 + rng() * 42,
          ch: SPARKLE_CHARS[i % SPARKLE_CHARS.length],
          gold: rng() > 0.35
        });
      }
      const miniPetals = [];
      for (let i = 0; i < 4; i++) {
        const ang = (i / 4) * TAU + rng() * 0.8;
        miniPetals.push({
          vx: Math.cos(ang) * (24 + rng() * 28),
          vy: Math.sin(ang) * (18 + rng() * 22) - 10,
          tone: rng()
        });
      }
      this.tapEffects.push({
        x: clientX,
        y: clientY,
        t: 0,
        dur: 1.15,
        sparkles,
        miniPetals
      });

      // Summon the nearest active butterfly (or spawn the hero butterfly early!)
      let best = null;
      let bestDist = Infinity;
      for (const b of this.butterflies) {
        if (this.bloomTime < b.spawn - 0.5 && b.id !== 0) continue;
        const d = Math.hypot(b.x - nx, b.y - ny);
        if (d < bestDist) {
          bestDist = d;
          best = b;
        }
      }
      if (best) {
        best.summonTarget = { x: nx, y: ny };
        best.summonTimer = 2.0;
        if (this.bloomTime < best.spawn) {
          best.spawn = this.bloomTime;
        }
      }
    }

    bindEvents() {
      window.addEventListener("resize", this.resize);

      const onDown = (e) => {
        if (this.mode !== "bouquet") return;
        this.dragActive = true;
        this.ptrDownX = e.clientX;
        this.ptrDownY = e.clientY;
        this.lastPtrX = e.clientX;
        this.lastPtrY = e.clientY;
        this.ptrMovedDist = 0;
      };

      const onMove = (e) => {
        if (this.dragActive) {
          const dx = e.clientX - this.lastPtrX;
          const dy = e.clientY - this.lastPtrY;
          this.ptrMovedDist += Math.hypot(dx, dy);
          this.lastPtrX = e.clientX;
          this.lastPtrY = e.clientY;
          if (this.ptrMovedDist >= 8) {
            this.targetYaw = clamp(this.targetYaw + dx * 0.0085, -1.35, 1.35);
            this.targetPitch = clamp(this.targetPitch + dy * 0.0055, -0.45, 0.55);
          }
        } else if (this.width > 0 && this.height > 0) {
          this.hoverYaw = ((e.clientX / this.width) - 0.5) * 0.18;
          this.hoverPitch = ((e.clientY / this.height) - 0.5) * 0.09;
        }
      };

      const onUp = (e) => {
        if (this.dragActive && this.ptrMovedDist < 10) {
          this.handleTap(e.clientX ?? this.ptrDownX, e.clientY ?? this.ptrDownY);
        }
        this.dragActive = false;
      };

      this.canvas.addEventListener("pointerdown", onDown);
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", () => {
        this.dragActive = false;
      });
    }

    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.max(1, Math.floor(this.width * this.dpr));
      this.canvas.height = Math.max(1, Math.floor(this.height * this.dpr));
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);

      // Sharp fine-grid mosaic: cellSize=3 on mobile (<560px), cellSize=4 on desktop/tablet
      this.cellSize = this.width < 560 ? 3 : 4;
      this.glyphAtlas = buildGlyphAtlas(this.cellSize);

      this.cols = Math.ceil(this.width / this.cellSize);
      this.rows = Math.ceil(this.height / this.cellSize);

      const gw = this.cols * this.cellSize;
      const gh = this.rows * this.cellSize;
      this.gridCanvas.width = gw;
      this.gridCanvas.height = gh;
      this.imageData = this.gridCtx.createImageData(gw, gh);
      this.pixels = new Uint32Array(this.imageData.data.buffer);

      const total = this.cols * this.rows;
      this.zBuf = new Float32Array(total);
      this.rBuf = new Float32Array(total);
      this.gBuf = new Float32Array(total);
      this.bBuf = new Float32Array(total);
      this.lumBuf = new Float32Array(total);
      this.matBuf = new Uint8Array(total);
      this.partBuf = new Int16Array(total);
    }

    setMode(mode) {
      this.mode = mode;
      if (mode === "bouquet") {
        this.bloomTime = 0;
        this.targetYaw = 0;
        this.targetPitch = 0;
        this.resetButterflies();
      }
    }

    replay() {
      this.mode = "bouquet";
      this.bloomTime = 0;
      this.targetYaw = 0;
      this.targetPitch = 0;
      this.resetButterflies();
    }

    start() {
      if (this.rafId !== null) return;
      this.lastTime = performance.now();
      this.rafId = requestAnimationFrame(this.tick);
    }

    stop() {
      if (this.rafId !== null) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    exportKeepsake(captionText, subtitleText) {
      const out = document.createElement("canvas");
      const w = this.canvas.width;
      const h = this.canvas.height;
      out.width = w;
      out.height = h;
      const octx = out.getContext("2d");
      octx.drawImage(this.canvas, 0, 0);

      // Subtle poetic footer stamped cleanly into the saved keepsake image
      octx.save();
      octx.textAlign = "center";
      octx.textBaseline = "bottom";
      const padBottom = Math.round(h * 0.045);
      if (captionText) {
        const fontPx = Math.max(18, Math.round(Math.min(w, h) * 0.028));
        octx.font = `italic 500 ${fontPx}px "Cormorant Garamond", Georgia, serif`;
        octx.fillStyle = "rgba(255, 228, 232, 0.92)";
        octx.shadowColor = "rgba(0, 0, 0, 0.9)";
        octx.shadowBlur = 14;
        octx.fillText(captionText, w * 0.5, h - padBottom - Math.round(fontPx * 0.9));
      }
      if (subtitleText) {
        const subPx = Math.max(11, Math.round(Math.min(w, h) * 0.015));
        octx.font = `400 ${subPx}px "JetBrains Mono", monospace`;
        octx.fillStyle = "rgba(216, 180, 132, 0.70)";
        octx.shadowBlur = 8;
        octx.fillText(subtitleText, w * 0.5, h - padBottom);
      }
      octx.restore();

      return out.toDataURL("image/png");
    }

    updateButterflies(dt) {
      if (this.mode !== "bouquet") return;
      const bt = this.bloomTime;
      const isPortrait = this.height > this.width * 1.15;
      const spreadScale = isPortrait ? 0.88 : 1.0;

      for (const b of this.butterflies) {
        if (bt < b.spawn) continue;
        b.flapPhase += dt * b.flapSpeed;

        let tx, ty, tz;
        if (b.summonTimer > 0 && b.summonTarget) {
          b.summonTimer -= dt;
          tx = b.summonTarget.x + Math.sin(this.elapsed * 2.8 + b.id) * 0.018;
          ty = b.summonTarget.y + Math.cos(this.elapsed * 3.2 + b.id) * 0.014;
          tz = 0.75;
          if (b.summonTimer <= 0) {
            b.summonTarget = null;
          }
        } else {
          // Graceful figure-8 / Lissajous flight orbit around the bouquet
          const age = bt - b.spawn;
          const enter = smoothstep(0.0, 2.2, age);
          const orbitX = b.baseX + Math.sin(age * b.freqX + b.phase) * b.ampX * spreadScale;
          const orbitY = b.baseY + Math.sin(age * b.freqY + b.phase * 1.3) * b.ampY * (isPortrait ? 0.85 : 1.0);
          tz = Math.sin(age * b.freqZ + b.phase * 0.7);

          // Hero butterfly occasionally hovers near a front tulip rim
          if (b.hoverTulip && age > 3.0) {
            const hoverCycle = Math.sin(age * 0.48);
            const hoverMask = smoothstep(0.55, 0.92, hoverCycle);
            tx = lerp(lerp(0.06, orbitX, enter), 0.44 + Math.sin(age * 2.0) * 0.015, hoverMask);
            ty = lerp(lerp(0.08, orbitY, enter), 0.34 + Math.cos(age * 2.4) * 0.012, hoverMask);
            tz = lerp(tz, 0.85, hoverMask);
          } else {
            tx = lerp(0.08 + b.id * 0.03, orbitX, enter);
            ty = lerp(0.06 + b.id * 0.02, orbitY, enter);
          }
        }

        const prevX = b.x;
        const prevY = b.y;
        const follow = Math.min(1, dt * (b.summonTimer > 0 ? 3.2 : 2.2));
        b.x += (tx - b.x) * follow;
        b.y += (ty - b.y) * follow;
        b.z += (tz - b.z) * follow;

        const vx = b.x - prevX;
        const vy = b.y - prevY;
        if (Math.hypot(vx, vy) > 0.0002) {
          const desiredAngle = Math.atan2(vy, vx) + PI * 0.5;
          let diff = desiredAngle - b.angle;
          while (diff > PI) diff -= TAU;
          while (diff < -PI) diff += TAU;
          b.angle += diff * Math.min(1, dt * 5.0);
        }

        // Emit golden stardust ASCII trail motes behind the wings
        b.trailTimer += dt;
        if (b.trailTimer >= 0.085) {
          b.trailTimer = 0;
          this.butterflyTrail.push({
            x: b.x * this.width + (Math.random() - 0.5) * 6,
            y: b.y * this.height + (Math.random() - 0.5) * 6,
            t: 0,
            dur: 0.9 + Math.random() * 0.5,
            ch: Math.random() > 0.65 ? "+" : (Math.random() > 0.5 ? "✦" : "·"),
            gold: Math.random() > 0.35
          });
        }
      }

      for (let i = this.butterflyTrail.length - 1; i >= 0; i--) {
        const m = this.butterflyTrail[i];
        m.t += dt;
        m.y += dt * 8;
        if (m.t >= m.dur) {
          this.butterflyTrail.splice(i, 1);
        }
      }
      if (this.butterflyTrail.length > 90) {
        this.butterflyTrail.splice(0, this.butterflyTrail.length - 90);
      }
    }

    drawButterfly(ctx, b) {
      if (this.mode !== "bouquet" || this.bloomTime < b.spawn) return;

      const fade = smoothstep(0.0, 1.0, this.bloomTime - b.spawn);
      // Organic flapping with graceful gliding pause when wave crest hits
      const glideWave = Math.sin(b.flapPhase * 0.32);
      const isGliding = glideWave > 0.68;
      const flap = isGliding
        ? 0.25 + 0.12 * Math.sin(b.flapPhase * 0.8)
        : Math.sin(b.flapPhase);
      const wingScaleX = 0.26 + 0.74 * Math.abs(Math.cos(flap * 1.12));

      const depthScale = 0.82 + 0.26 * ((b.z + 1) * 0.5);
      const tile = Math.max(2, Math.round((this.width < 560 ? 2.1 : 2.6) * b.scale * depthScale));
      const inner = Math.max(1.5, tile - 0.6);

      ctx.save();
      ctx.translate(b.x * this.width, b.y * this.height);
      ctx.rotate(b.angle * 0.55);
      ctx.globalAlpha = fade * (0.76 + 0.24 * ((b.z + 1) * 0.5));

      // Subtle warm aura halo behind each golden butterfly
      const aura = ctx.createRadialGradient(0, 0, 0, 0, 0, tile * 9);
      aura.addColorStop(0, "rgba(255, 222, 162, 0.26)");
      aura.addColorStop(1, "rgba(255, 222, 162, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(0, 0, tile * 9, 0, TAU);
      ctx.fill();

      const pal = b.palette;
      const rows = WING_PATTERN.length;
      const cols = WING_PATTERN[0].length;
      const halfH = rows * 0.5;

      // Render left & right wings from crisp diamond-art micro-tiles
      for (const side of [-1, 1]) {
        for (let r = 0; r < rows; r++) {
          const rowStr = WING_PATTERN[r];
          for (let c = 0; c < cols; c++) {
            const ch = rowStr.charCodeAt(c);
            if (ch === 48) continue; // '0'
            let col;
            if (ch === 49) col = pal.base;
            else if (ch === 50) col = pal.accent;
            else if (ch === 51) col = pal.pearl;
            else col = pal.rim;

            const px = side * (c + 0.7) * tile * wingScaleX;
            const py = (r - halfH) * tile;
            ctx.fillStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
            ctx.fillRect(px - inner * 0.5, py - inner * 0.5, inner, inner);
          }
        }
      }

      // Slender bronze-gold body & tiny antennae
      ctx.fillStyle = "rgb(148, 96, 62)";
      for (let r = -2.8; r <= 2.8; r += 1.0) {
        ctx.fillRect(-inner * 0.45, r * tile, inner * 0.9, inner * 0.9);
      }
      ctx.fillStyle = "rgb(255, 232, 186)";
      ctx.fillRect(-tile * 1.1, -tile * 3.8, 1.5, 1.5);
      ctx.fillRect(tile * 0.8, -tile * 3.8, 1.5, 1.5);

      ctx.restore();
    }

    drawButterflyLayer(ctx, front) {
      if (this.mode !== "bouquet") return;
      for (const b of this.butterflies) {
        const isFront = b.z >= -0.05;
        if (isFront === front) {
          this.drawButterfly(ctx, b);
        }
      }
    }

    drawButterflyTrails(ctx) {
      if (this.butterflyTrail.length === 0) return;
      ctx.save();
      ctx.font = `500 ${this.width < 560 ? 8 : 9}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const m of this.butterflyTrail) {
        const p = m.t / m.dur;
        const a = (1 - p) * 0.78;
        ctx.fillStyle = m.gold
          ? `rgba(255, 224, 158, ${a.toFixed(3)})`
          : `rgba(255, 208, 212, ${a.toFixed(3)})`;
        ctx.fillText(m.ch, m.x, m.y);
      }
      ctx.restore();
    }

    drawTapEffects(ctx) {
      if (this.tapEffects.length === 0) return;
      ctx.save();
      ctx.font = `600 11px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = this.tapEffects.length - 1; i >= 0; i--) {
        const fx = this.tapEffects[i];
        const p = fx.t / fx.dur;
        if (p >= 1) {
          this.tapEffects.splice(i, 1);
          continue;
        }
        const e = easeOutCubic(p);
        const alpha = Math.sin(p * PI) * 0.95;

        // Soft expanding golden ring halo
        ctx.save();
        ctx.strokeStyle = `rgba(255, 222, 168, ${(alpha * 0.35).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(fx.x, fx.y, 10 + e * 44, 0, TAU);
        ctx.stroke();
        ctx.restore();

        for (const sp of fx.sparkles) {
          const sx = fx.x + Math.cos(sp.ang) * sp.speed * e;
          const sy = fx.y + Math.sin(sp.ang) * sp.speed * e;
          ctx.fillStyle = sp.gold
            ? `rgba(255, 228, 168, ${alpha.toFixed(3)})`
            : `rgba(255, 214, 220, ${alpha.toFixed(3)})`;
          ctx.fillText(sp.ch, sx, sy);
        }

        for (const mp of fx.miniPetals) {
          const mx = fx.x + mp.vx * fx.t;
          const my = fx.y + mp.vy * fx.t + 16 * fx.t * fx.t;
          this.drawCluster(ctx, mx, my, [[0, 0], [1, 0], [0, 1]], mp.tone, alpha * 0.9);
        }
      }
      ctx.restore();
    }

    updateWindAndPetals(dt) {
      if (this.mode !== "bouquet" || this.bloomTime < 10.6) return;
      // Trigger a gentle warm left-to-right wind breeze every ~8.5 seconds
      if (this.bloomTime - this.lastWindGust > 8.5) {
        this.lastWindGust = this.bloomTime;
        const shapes = [
          [[0, 0], [1, 0], [0, 1], [1, 1]],
          [[1, 0], [0, 1], [1, 1], [2, 1]]
        ];
        for (let i = 0; i < 6; i++) {
          this.windPetals.push({
            x: 0.14 + Math.random() * 0.25,
            y: 0.24 + Math.random() * 0.34,
            vx: 0.10 + Math.random() * 0.10,
            vy: -0.02 + Math.random() * 0.05,
            phase: Math.random() * TAU,
            t: 0,
            dur: 3.4 + Math.random() * 1.4,
            shape: shapes[i % shapes.length],
            tone: Math.random()
          });
        }
      }
      for (let i = this.windPetals.length - 1; i >= 0; i--) {
        const wp = this.windPetals[i];
        wp.t += dt;
        wp.x += wp.vx * dt;
        wp.y += (wp.vy + Math.sin(wp.t * 3.0 + wp.phase) * 0.022) * dt;
        if (wp.t >= wp.dur || wp.x > 1.08) {
          this.windPetals.splice(i, 1);
        }
      }
    }

    drawGodRays(ctx, strength) {
      if (strength <= 0.005) return;
      const w = this.width;
      const h = this.height;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";

      const glow = ctx.createRadialGradient(
        w * 0.08, h * 0.02, 0,
        w * 0.28, h * 0.24, Math.max(w, h) * 0.72
      );
      glow.addColorStop(0, `rgba(255, 206, 136, ${0.15 * strength})`);
      glow.addColorStop(0.45, `rgba(218, 152, 92, ${0.055 * strength})`);
      glow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      const rays = [
        { x: -0.05, width: 0.24, angle: 0.62, alpha: 0.068 },
        { x: 0.09, width: 0.16, angle: 0.55, alpha: 0.050 },
        { x: 0.23, width: 0.24, angle: 0.49, alpha: 0.036 }
      ];
      const rayLen = Math.hypot(w, h) * 1.15;
      const pulse = 0.92 + 0.08 * Math.sin(this.elapsed * 0.55);

      for (let i = 0; i < rays.length; i++) {
        const ray = rays[i];
        const drift = Math.sin(this.elapsed * 0.28 + i * 1.4) * 14;
        ctx.save();
        ctx.translate(w * ray.x + drift, -40);
        ctx.rotate(-ray.angle);
        const rw = w * ray.width;
        const sideGrad = ctx.createLinearGradient(-rw * 0.5, 0, rw * 0.5, 0);
        sideGrad.addColorStop(0, "rgba(255, 214, 148, 0)");
        sideGrad.addColorStop(0.5, `rgba(255, 214, 148, ${ray.alpha * strength * pulse})`);
        sideGrad.addColorStop(1, "rgba(255, 214, 148, 0)");
        ctx.fillStyle = sideGrad;
        ctx.fillRect(-rw * 0.5, 0, rw, rayLen);
        ctx.restore();
      }

      ctx.restore();
    }

    drawSoftBackdropGlow(ctx, strength, musicEnergy) {
      if (strength <= 0.01) return;
      const w = this.width;
      const h = this.height;
      const boost = 1.0 + musicEnergy * 0.48;
      ctx.save();
      const bgGlow = ctx.createRadialGradient(
        w * 0.5, h * 0.36, 0,
        w * 0.5, h * 0.44, Math.min(w, h) * (0.44 + musicEnergy * 0.08)
      );
      bgGlow.addColorStop(0, `rgba(222, 92, 114, ${0.14 * strength * boost})`);
      bgGlow.addColorStop(0.55, `rgba(174, 120, 72, ${0.06 * strength * boost})`);
      bgGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    drawCluster(ctx, x, y, shape, tone, alpha) {
      const s = this.width < 560 ? 3 : 4;
      const inner = Math.max(2, s - 1);
      ctx.save();
      for (let k = 0; k < shape.length; k++) {
        const cell = shape[k];
        const shade = 0.72 + 0.28 * ((k + 1) / shape.length);
        const col = mixRgb(PETAL_DEEP, PETAL_PALE, clamp(tone * 0.62 + (k % 3) * 0.18, 0, 1));
        const r = Math.round(col[0] * shade);
        const g = Math.round(col[1] * shade);
        const b = Math.round(col[2] * shade);
        const px = Math.round(x + cell[0] * s);
        const py = Math.round(y + cell[1] * s);
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha.toFixed(2)})`;
        ctx.fillRect(px, py, inner, inner);
        ctx.fillStyle = `rgba(${Math.min(255, r + 32)},${Math.min(255, g + 22)},${Math.min(255, b + 24)},${(alpha * 0.85).toFixed(2)})`;
        ctx.fillRect(px + 1, py + 1, 1, 1);
      }
      ctx.restore();
    }

    drawAmbientParticles(ctx, bouquetAlpha) {
      const w = this.width;
      const h = this.height;

      ctx.save();
      ctx.font = `500 ${this.width < 560 ? 8 : 9}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const s of this.sparkles) {
        const tw = 0.15 + 0.85 * Math.pow(0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase), 2.5);
        const a = s.alpha * tw * lerp(0.52, 0.90, bouquetAlpha);
        ctx.fillStyle = `rgba(255, 240, 232, ${a.toFixed(3)})`;
        ctx.fillText(s.ch, s.x * w, s.y * h);
      }

      // Dramatic soft sparkle burst around ribbon tying ceremony (9.75s..11.8s)
      if (this.mode === "bouquet" && this.bloomTime > 9.6 && this.bloomTime < 12.2) {
        const minD = Math.min(w, h);
        const cx = w * 0.5;
        const cy = h * 0.59;
        ctx.font = `600 12px "JetBrains Mono", monospace`;
        for (const bs of this.burstSparkles) {
          const local = (this.bloomTime - bs.delay) / bs.dur;
          if (local <= 0 || local >= 1) continue;
          const e = easeOutCubic(local);
          const dist = bs.dist * minD * (0.25 + 0.95 * e);
          const px = cx + Math.cos(bs.ang) * dist;
          const py = cy + Math.sin(bs.ang) * dist * 0.68;
          const a = Math.sin(local * PI) * 0.88;
          ctx.fillStyle = `rgba(255, 232, 224, ${a.toFixed(3)})`;
          ctx.fillText(bs.ch, px, py);
        }
      }
      ctx.restore();

      for (const p of this.petals) {
        const py = ((p.y + this.elapsed * p.vy) % 1.08) - 0.04;
        const px = p.x + Math.sin(this.elapsed * 0.65 + p.phase) * p.sway;
        const distCenter = Math.hypot(px - 0.5, py - 0.44);
        const dim = this.mode === "ambient"
          ? 0.46
          : smoothstep(0.24, 0.40, distCenter) * 0.88 + 0.04;
        if (dim > 0.06) {
          this.drawCluster(ctx, px * w, py * h, p.shape, p.tone, dim);
        }
      }

      // Wind-swept loose petals drifting gently left-to-right toward Edinburgh
      for (const wp of this.windPetals) {
        const p = wp.t / wp.dur;
        const a = Math.sin(p * PI) * 0.88;
        this.drawCluster(ctx, wp.x * w, wp.y * h, wp.shape, wp.tone, a);
      }

      // Rising pink ASCII petal embers from dissolved farewell letter
      if (this.dissolveEmbers.length > 0) {
        let alive = 0;
        for (const em of this.dissolveEmbers) {
          if (em.t >= em.dur) continue;
          alive++;
          const p = em.t / em.dur;
          const ox = (em.x + em.vx * em.t) * w;
          const oy = (em.y + em.vy * em.t) * h;
          const alpha = Math.sin(p * PI) * 0.90;
          this.drawCluster(ctx, ox, oy, em.shape, em.tone, alpha);
        }
        if (alive === 0) {
          this.dissolveEmbers = [];
        }
      }

      // Swirling pink pixel vortex spiraling into the tulip waves
      if (this.mode === "bouquet" && this.bloomTime < 8.8) {
        const minD = Math.min(w, h);
        for (const vs of this.vortexShards) {
          const local = (this.bloomTime - vs.start) / vs.dur;
          if (local <= 0 || local >= 1) continue;
          const e = easeInOutCubic(local);
          const ang = vs.angle0 + vs.spin * e;
          const rad = vs.radius0 * minD * (1 - e);
          const ox = w * vs.tx + Math.cos(ang) * rad;
          const oy = h * vs.ty + Math.sin(ang) * rad * 0.82;
          const alpha = Math.sin(local * PI) * 0.90;
          this.drawCluster(ctx, ox, oy, vs.shape, vs.tone, alpha);
        }
      }
    }

    renderBouquet(ctx) {
      const cols = this.cols;
      const rows = this.rows;
      const cellSize = this.cellSize;
      const gw = cols * cellSize;
      const zBuf = this.zBuf;
      const rBuf = this.rBuf;
      const gBuf = this.gBuf;
      const bBuf = this.bBuf;
      const lumBuf = this.lumBuf;
      const matBuf = this.matBuf;
      const partBuf = this.partBuf;
      const pixels = this.pixels;

      zBuf.fill(-1e9);
      partBuf.fill(0);
      pixels.fill(0);

      const bt = this.bloomTime;
      // EXTENDED ~11.5s CINEMATIC CHOREOGRAPHY
      const wrapProg = easeOutCubic(clamp(bt / 2.25, 0, 1));             // Act 1: 0.0s - 2.25s
      const stemProg = easeOutCubic(clamp((bt - 1.60) / 1.95, 0, 1));    // Act 2: 1.60s - 3.55s
      const leafProg = easeOutCubic(clamp((bt - 1.90) / 1.90, 0, 1));    // Act 2: 1.90s - 3.80s
      const fillerProg = easeOutCubic(clamp((bt - 7.15) / 1.65, 0, 1));  // Fillers sparkle in late Act 3B

      // Act 4: Dramatic 3-beat ribbon tying ceremony (8.4s - 11.3s)
      const waistCinch = smoothstep(8.45, 9.28, bt);
      const bandSweep = easeInOutCubic(clamp((bt - 8.40) / 0.85, 0, 1));
      const knotPop = easeOutBack(clamp((bt - 9.15) / 0.50, 0, 1));
      const loopDraw = easeInOutCubic(clamp((bt - 9.28) / 0.96, 0, 1));
      const tailDraw = easeOutCubic(clamp((bt - 10.00) / 1.28, 0, 1));
      const tailSettle = smoothstep(10.35, 11.65, bt);

      // Periodic warm breeze lean during Act 5
      let windLean = 0;
      if (bt > 10.6 && this.lastWindGust > 0) {
        const gustAge = bt - this.lastWindGust;
        if (gustAge >= 0 && gustAge < 3.6) {
          windLean = Math.sin((gustAge / 3.6) * PI) * 0.065;
        }
      }

      const swayStrength = smoothstep(1.8, 6.2, bt);
      const swayYaw = Math.sin(this.elapsed * 0.52) * 0.10 * swayStrength + windLean * 0.9;
      const swayPitch = Math.sin(this.elapsed * 0.36 + 0.8) * 0.032 * swayStrength;
      const swayRoll = Math.sin(this.elapsed * 0.42) * 0.020 * swayStrength - windLean;

      const rotY = this.currentYaw + this.hoverYaw * 0.36 + swayYaw;
      const rotX = this.currentPitch + this.hoverPitch * 0.28 + swayPitch - 0.06;
      const rotZ = swayRoll;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const cosZ = Math.cos(rotZ);
      const sinZ = Math.sin(rotZ);

      // Portrait mobile-aware framing (guarantees BOTH kraft shoulders unclipped on 360px-430px!)
      const isPortrait = this.height > this.width * 1.15;
      const usableH = this.height * (isPortrait ? 0.70 : 0.77);
      const usableW = this.width * (isPortrait ? 0.92 : 0.86);
      const worldSpanY = isPortrait ? 2.26 : 2.24;
      const worldSpanX = isPortrait ? 2.22 : 1.78;
      const pxPerUnit = Math.min(usableH / worldSpanY, usableW / worldSpanX);
      const scaleCells = pxPerUnit / cellSize;

      const centerCol = (this.width * 0.5) / cellSize;
      const centerRow = (this.height * (isPortrait ? 0.455 : 0.445)) / cellSize;
      const camZ = 4.35;
      const yOffset = 0.02;

      const lx = -0.56;
      const ly = 0.64;
      const lz = 0.52;
      const rxL = 0.66;
      const ryL = 0.20;
      const rzL = 0.72;

      const shimmerPhase = this.elapsed * 1.25;
      const waistY = -0.46;

      const geo = this.geometry;
      const N = geo.count;
      const gx = geo.x;
      const gy = geo.y;
      const gz = geo.z;
      const gcx = geo.cx;
      const gcy = geo.cy;
      const gcz = geo.cz;
      const gnx = geo.nx;
      const gny = geo.ny;
      const gnz = geo.nz;
      const gr = geo.r;
      const gg = geo.g;
      const gb = geo.b;
      const gGroup = geo.group;
      const gMat = geo.mat;
      const gPart = geo.part;
      const gDelay = geo.delay;
      const gParam = geo.param;

      for (let i = 0; i < N; i++) {
        const grp = gGroup[i];
        let x, y, z;
        let fade = 1.0;
        let glowPulse = 0.0;
        let budTint = 0.0;

        if (grp === GROUP_WRAPPER) {
          const p = clamp((wrapProg - gDelay[i] * 0.44) / 0.56, 0, 1);
          if (p <= 0.01) continue;
          const e = easeOutCubic(p);
          x = lerp(gcx[i], gx[i], e);
          y = lerp(gcy[i], gy[i], e);
          z = lerp(gcz[i], gz[i], e);
          if (waistCinch > 0.001) {
            const cinchMask = Math.exp(-Math.pow((y - waistY) / 0.16, 2));
            const squeeze = 1.0 - 0.095 * waistCinch * cinchMask;
            x *= squeeze;
            z *= squeeze;
          }
          fade = 0.45 + 0.55 * e;
        } else if (grp === GROUP_STEM) {
          const p = clamp((stemProg - gDelay[i] * 0.48) / 0.52, 0, 1);
          if (p <= 0.01) continue;
          const e = easeOutCubic(p);
          x = lerp(gcx[i], gx[i], e);
          y = lerp(gcy[i], gy[i], e);
          z = lerp(gcz[i], gz[i], e);
          fade = 0.45 + 0.55 * e;
        } else if (grp === GROUP_LEAF) {
          const p = clamp((leafProg - gDelay[i] * 0.48) / 0.52, 0, 1);
          if (p <= 0.01) continue;
          const e = easeOutCubic(p);
          x = lerp(gcx[i], gx[i], e);
          y = lerp(gcy[i], gy[i], e);
          z = lerp(gcz[i], gz[i], e);
          fade = 0.4 + 0.6 * e;
        } else if (grp === GROUP_TULIP) {
          // TRUE 2-STAGE TULIP BLOOMING (*MEKAR*):
          // Stage 3A: tight slender closed bud rises first!
          // Stage 3B: outer 3 petals open first, then inner 3 petals lag 0.28s behind!
          const tIdx = Math.round(gDelay[i]);
          const riseStart = TULIP_RISE_START[tIdx] || 2.8;
          const riseLocal = clamp((bt - riseStart) / 1.15, 0, 1);
          if (riseLocal <= 0.01) continue;

          const isInner = gParam[i] >= 1.5;
          const bloomStart = (TULIP_BLOOM_START[tIdx] || 5.0) + (isInner ? 0.28 : 0.0);
          const bloomLocal = clamp((bt - bloomStart) / 1.85, 0, 1);
          const bloomOpen = bloomLocal > 0 ? easeOutBack(bloomLocal) : 0;
          const openClamped = clamp(bloomOpen, 0, 1.04);

          const rise = easeOutCubic(riseLocal);
          const bx = lerp(gcx[i], gx[i], openClamped);
          const by = lerp(gcy[i], gy[i], openClamped);
          const bz = lerp(gcz[i], gz[i], openClamped);

          const twist = (1 - rise) * 0.28 * (tIdx % 2 === 0 ? 1 : -1) + (1 - clamp(bloomLocal, 0, 1)) * 0.10 * (isInner ? -1 : 1);
          const dx = lerp(bx * 0.65, bx, rise);
          const dz = lerp(bz * 0.65, bz, rise);
          const cTw = Math.cos(twist);
          const sTw = Math.sin(twist);
          x = dx * cTw - dz * sTw;
          z = dx * sTw + dz * cTw;
          y = lerp(waistY + 0.42 + (by - (waistY + 0.42)) * 0.42, by, rise);

          // Tight buds start slightly deeper rose, warming up gracefully as they bloom!
          budTint = 1.0 - smoothstep(0.0, 0.85, bloomLocal);
          if (bloomLocal > 0 && bloomLocal < 1.0) {
            glowPulse = Math.sin(bloomLocal * PI) * 0.18;
          }
          fade = 0.40 + 0.60 * rise;
        } else if (grp === GROUP_BOW) {
          const kind = gDelay[i];
          if (kind === BOW_BAND) {
            if (bandSweep <= 0.001 || gParam[i] > bandSweep) continue;
            const tight = smoothstep(0.5, 1.0, bandSweep);
            x = gx[i] * (1.0 - 0.08 * tight);
            y = gy[i];
            z = gz[i] * (1.0 - 0.08 * tight);
            fade = clamp((bandSweep - gParam[i]) * 8.0, 0.45, 1.0);
          } else if (kind === BOW_KNOT) {
            if (knotPop <= 0.01) continue;
            x = lerp(gcx[i], gx[i], knotPop);
            y = lerp(gcy[i], gy[i], knotPop);
            z = lerp(gcz[i], gz[i], knotPop);
            glowPulse = Math.sin(clamp((bt - 9.15) / 0.55, 0, 1) * PI) * 0.14;
            fade = clamp(knotPop * 1.3, 0.35, 1.0);
          } else if (kind === BOW_LOOP) {
            if (loopDraw <= 0.001 || gParam[i] > loopDraw) continue;
            const edgeElastic = easeOutBack(clamp((loopDraw - gParam[i]) * 4.5, 0, 1));
            x = lerp(gcx[i], gx[i], edgeElastic);
            y = lerp(gcy[i], gy[i], edgeElastic);
            z = lerp(gcz[i], gz[i], edgeElastic);
            fade = clamp((loopDraw - gParam[i]) * 6.0, 0.40, 1.0);
          } else {
            if (tailDraw <= 0.001 || gParam[i] > tailDraw) continue;
            const t = gParam[i];
            const flutter = Math.sin(t * 9.0 - bt * 7.8) * 0.052 * (1.0 - tailSettle) * t;
            x = gx[i] + flutter;
            y = gy[i];
            z = gz[i] + Math.abs(flutter) * 0.4;
            fade = clamp((tailDraw - t) * 7.0, 0.42, 1.0);
          }
        } else {
          const p = clamp((fillerProg - gDelay[i] * 0.55) / 0.45, 0, 1);
          if (p <= 0.01) continue;
          const e = easeOutBack(p);
          x = lerp(gcx[i], gx[i], e);
          y = lerp(gcy[i], gy[i], e);
          z = lerp(gcz[i], gz[i], e);
          glowPulse = Math.sin(p * PI) * 0.18;
          fade = clamp(p * 1.4, 0, 1);
        }

        const x1 = x * cosY + z * sinY;
        const z1 = -x * sinY + z * cosY;
        const y1 = y + yOffset;
        const y2 = y1 * cosX - z1 * sinX;
        const z2 = y1 * sinX + z1 * cosX;
        const x3 = x1 * cosZ - y2 * sinZ;
        const y3 = x1 * sinZ + y2 * cosZ;
        const z3 = z2;

        const invZ = camZ / (camZ - z3);
        const col = Math.floor(centerCol + x3 * scaleCells * invZ);
        const row = Math.floor(centerRow - y3 * scaleCells * invZ);
        if (col < 0 || col >= cols || row < 0 || row >= rows) continue;

        const idx = row * cols + col;
        if (z3 <= zBuf[idx]) continue;

        zBuf[idx] = z3;

        const nx1 = gnx[i] * cosY + gnz[i] * sinY;
        const nz1 = -gnx[i] * sinY + gnz[i] * cosY;
        const ny2 = gny[i] * cosX - nz1 * sinX;
        let nz2 = gny[i] * sinX + nz1 * cosX;
        let nx3 = nx1 * cosZ - ny2 * sinZ;
        let ny3 = nx1 * sinZ + ny2 * cosZ;

        const mat = gMat[i];
        let isBackPetal = false;
        if (mat === MAT_PETAL && nz2 < 0) {
          isBackPetal = true;
          nx3 = -nx3;
          ny3 = -ny3;
          nz2 = -nz2;
        }

        const ndl = nx3 * lx + ny3 * ly + nz2 * lz;
        const diff = ndl > 0 ? ndl : -ndl * 0.18;
        const rimRaw = nx3 * rxL + ny3 * ryL + nz2 * rzL;
        const rim = rimRaw > 0 ? rimRaw * 0.18 : 0;

        const hx = lx;
        const hy = ly;
        const hz = lz + 1.0;
        const hLen = Math.hypot(hx, hy, hz) || 1;
        const ndh = Math.max(0, (nx3 * hx + ny3 * hy + nz2 * hz) / hLen);

        let spec = 0;
        if (mat === MAT_DEW) {
          spec = 0.65 + 0.25 * Math.sin(shimmerPhase * 2.0 + i);
        } else if (mat === MAT_PETAL && !isBackPetal) {
          spec = Math.pow(ndh, 16) * 0.22;
        } else if (mat === MAT_BOW) {
          spec = Math.pow(ndh, 14) * 0.14;
        } else if (mat === MAT_WRAPPER) {
          spec = Math.pow(ndh, 12) * 0.08;
        }

        const shimmer = (mat === MAT_PETAL || mat === MAT_DEW)
          ? 0.03 * Math.sin(shimmerPhase + x3 * 4.0 + y3 * 3.0)
          : 0;

        const lumBase = isBackPetal ? 0.56 + diff * 0.24 : 0.36 + diff * 0.56 + rim + spec + shimmer + glowPulse;
        const lum = clamp(lumBase * fade, isBackPetal ? 0.42 : 0.06, 1.15);
        const mult = 0.28 + Math.min(1.02, lum) * 0.78;

        const baseR = budTint > 0.01 ? lerp(gr[i], PETAL_BUD[0], budTint * 0.46) : gr[i];
        const baseG = budTint > 0.01 ? lerp(gg[i], PETAL_BUD[1], budTint * 0.46) : gg[i];
        const baseB = budTint > 0.01 ? lerp(gb[i], PETAL_BUD[2], budTint * 0.46) : gb[i];

        const goldenRim = (mat === MAT_PETAL || mat === MAT_WRAPPER) && !isBackPetal
          ? Math.max(0, -nx3 * 0.65 + ny3 * 0.72) * (1 - Math.abs(nz2)) * 0.24 * fade
          : 0;

        if (mat === MAT_DEW) {
          rBuf[idx] = Math.min(255, baseR * mult + spec * 48);
          gBuf[idx] = Math.min(255, baseG * mult + spec * 42);
          bBuf[idx] = Math.min(255, baseB * mult + spec * 44);
        } else if (isBackPetal) {
          const br = lerp(baseR, INNER_WINE[0], 0.72);
          const bg = lerp(baseG, INNER_WINE[1], 0.72);
          const bb = lerp(baseB, INNER_WINE[2], 0.72);
          const innerMult = 0.58 + lum * 0.24;
          rBuf[idx] = Math.min(255, br * innerMult);
          gBuf[idx] = Math.min(255, bg * innerMult);
          bBuf[idx] = Math.min(255, bb * innerMult);
        } else {
          rBuf[idx] = Math.min(255, baseR * mult + spec * 44 + goldenRim * 158);
          gBuf[idx] = Math.min(255, baseG * mult + spec * 32 + goldenRim * 100);
          bBuf[idx] = Math.min(255, baseB * mult + spec * 34 + goldenRim * 42);
        }
        lumBuf[idx] = lum;
        matBuf[idx] = mat;
        partBuf[idx] = gPart[i];
      }

      // Pass 1.5: Fast 1-cell morphological hole-filler for tulip petals
      for (let row = 1; row < rows - 1; row++) {
        const rowOff = row * cols;
        for (let col = 1; col < cols - 1; col++) {
          const idx = rowOff + col;
          const myPart = partBuf[idx];
          const myZ = zBuf[idx];
          const lIdx = idx - 1;
          const rIdx = idx + 1;
          const lp = partBuf[lIdx];
          const rp = partBuf[rIdx];
          if (lp >= 10 && lp <= 21 && lp === rp && (myPart === 0 || (myPart !== lp && zBuf[lIdx] > myZ + 0.04 && zBuf[rIdx] > myZ + 0.04))) {
            zBuf[idx] = (zBuf[lIdx] + zBuf[rIdx]) * 0.5;
            rBuf[idx] = (rBuf[lIdx] + rBuf[rIdx]) * 0.5;
            gBuf[idx] = (gBuf[lIdx] + gBuf[rIdx]) * 0.5;
            bBuf[idx] = (bBuf[lIdx] + bBuf[rIdx]) * 0.5;
            lumBuf[idx] = (lumBuf[lIdx] + lumBuf[rIdx]) * 0.5;
            matBuf[idx] = matBuf[lIdx];
            partBuf[idx] = lp;
            continue;
          }
          const uIdx = idx - cols;
          const dIdx = idx + cols;
          const up = partBuf[uIdx];
          const dp = partBuf[dIdx];
          if (up >= 10 && up <= 21 && up === dp && (myPart === 0 || (myPart !== up && zBuf[uIdx] > myZ + 0.04 && zBuf[dIdx] > myZ + 0.04))) {
            zBuf[idx] = (zBuf[uIdx] + zBuf[dIdx]) * 0.5;
            rBuf[idx] = (rBuf[uIdx] + rBuf[dIdx]) * 0.5;
            gBuf[idx] = (gBuf[uIdx] + gBuf[dIdx]) * 0.5;
            bBuf[idx] = (bBuf[uIdx] + bBuf[dIdx]) * 0.5;
            lumBuf[idx] = (lumBuf[uIdx] + lumBuf[dIdx]) * 0.5;
            matBuf[idx] = matBuf[uIdx];
            partBuf[idx] = up;
          }
        }
      }

      // Pass 2: Z-buffer contact shading + silky ASCII diamond-art tile rasterization
      const atlas = this.glyphAtlas;
      const maxGlyph = atlas.length - 1;
      const inner = cellSize - 1;

      for (let row = 0; row < rows; row++) {
        const rowOff = row * cols;
        const basePy = row * cellSize;
        for (let col = 0; col < cols; col++) {
          const idx = rowOff + col;
          const myPart = partBuf[idx];
          if (myPart === 0) continue;

          const myZ = zBuf[idx];
          let occ = 1.0;

          if (col > 0) {
            const ni = idx - 1;
            const np = partBuf[ni];
            if (np !== 0 && np !== myPart && zBuf[ni] > myZ + 0.02) occ = Math.min(occ, 0.58);
            else if (myPart >= 10 && myPart <= 21 && (np === 0 || zBuf[ni] < myZ - 0.12)) occ = Math.min(occ, 0.82);
          }
          if (col < cols - 1) {
            const ni = idx + 1;
            const np = partBuf[ni];
            if (np !== 0 && np !== myPart && zBuf[ni] > myZ + 0.02) occ = Math.min(occ, 0.58);
            else if (myPart >= 10 && myPart <= 21 && (np === 0 || zBuf[ni] < myZ - 0.12)) occ = Math.min(occ, 0.82);
          }
          if (row > 0) {
            const ni = idx - cols;
            const np = partBuf[ni];
            if (np !== 0 && np !== myPart && zBuf[ni] > myZ + 0.02) occ = Math.min(occ, 0.56);
            else if (myPart >= 10 && myPart <= 21 && (np === 0 || zBuf[ni] < myZ - 0.12)) occ = Math.min(occ, 0.84);
          }
          if (row < rows - 1) {
            const ni = idx + cols;
            const np = partBuf[ni];
            if (np !== 0 && np !== myPart && zBuf[ni] > myZ + 0.02) occ = Math.min(occ, 0.62);
            else if (myPart >= 10 && myPart <= 21 && (np === 0 || zBuf[ni] < myZ - 0.12)) occ = Math.min(occ, 0.80);
          }

          const rr = rBuf[idx] * occ;
          const gg = gBuf[idx] * occ;
          const bb = bBuf[idx] * occ;
          const lum = lumBuf[idx] * occ;
          const mat = matBuf[idx];

          const gIdx = mat === MAT_DEW
            ? maxGlyph
            : clamp(Math.floor(clamp(lum, 0, 1) * maxGlyph), 1, maxGlyph);
          const mask = atlas[gIdx];

          const bgScale = mat === MAT_CENTER ? 0.92 : 0.88;
          const fgScale = mat === MAT_DEW ? 1.20 : 1.12;
          const fgLift = mat === MAT_DEW ? 18 : 6;
          const seamScale = mat === MAT_CENTER ? 0.72 : 0.62;

          const bgR = clamp(Math.round(rr * bgScale), 0, 255);
          const bgG = clamp(Math.round(gg * bgScale), 0, 255);
          const bgB = clamp(Math.round(bb * bgScale), 0, 255);
          const bgCol = (255 << 24) | (bgB << 16) | (bgG << 8) | bgR;

          const fgR = clamp(Math.round(rr * fgScale + fgLift), 0, 255);
          const fgG = clamp(Math.round(gg * fgScale + fgLift * 0.85), 0, 255);
          const fgB = clamp(Math.round(bb * fgScale + fgLift * 0.88), 0, 255);
          const fgCol = (255 << 24) | (fgB << 16) | (fgG << 8) | fgR;

          const smR = clamp(Math.round(rr * seamScale), 0, 255);
          const smG = clamp(Math.round(gg * seamScale), 0, 255);
          const smB = clamp(Math.round(bb * seamScale), 0, 255);
          const smCol = (255 << 24) | (smB << 16) | (smG << 8) | smR;

          const basePx = col * cellSize;
          for (let py = 0; py < cellSize; py++) {
            const pRow = (basePy + py) * gw + basePx;
            const mRow = py * cellSize;
            const isBottomSeam = py === inner;
            for (let px = 0; px < cellSize; px++) {
              if (isBottomSeam || px === inner) {
                pixels[pRow + px] = smCol;
              } else {
                pixels[pRow + px] = mask[mRow + px] ? fgCol : bgCol;
              }
            }
          }
        }
      }

      this.gridCtx.putImageData(this.imageData, 0, 0);
      ctx.save();
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(this.gridCanvas, 0, 0);
      ctx.restore();
    }

    tick(now) {
      const dt = Math.min(0.05, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.elapsed += dt;

      if (this.mode === "bouquet") {
        this.bloomTime += dt;
      }

      if (this.dissolveEmbers.length > 0) {
        for (const em of this.dissolveEmbers) {
          em.t += dt;
        }
      }
      if (this.tapEffects.length > 0) {
        for (const fx of this.tapEffects) {
          fx.t += dt;
        }
      }

      this.updateButterflies(dt);
      this.updateWindAndPetals(dt);

      this.currentYaw += (this.targetYaw - this.currentYaw) * Math.min(1, dt * 6);
      this.currentPitch += (this.targetPitch - this.currentPitch) * Math.min(1, dt * 6);

      const musicEnergy = (window.BouquetAudio && typeof window.BouquetAudio.getEnergy === "function")
        ? window.BouquetAudio.getEnergy(this.elapsed)
        : 0;

      const ctx = this.ctx;
      ctx.fillStyle = "#040304";
      ctx.fillRect(0, 0, this.width, this.height);

      const bouquetVis = this.mode === "bouquet" ? smoothstep(0.0, 3.8, this.bloomTime) : 0;

      this.drawSoftBackdropGlow(ctx, bouquetVis, musicEnergy);

      const rayStrength = this.mode === "bouquet"
        ? 0.20 + 0.44 * smoothstep(0.0, 2.2, this.bloomTime) + 0.36 * smoothstep(8.8, 11.4, this.bloomTime) + musicEnergy * 0.16
        : 0.24;
      this.drawGodRays(ctx, rayStrength);

      // Butterflies gliding behind the bouquet (3D depth layering!)
      this.drawButterflyLayer(ctx, false);

      if (this.mode === "bouquet") {
        this.renderBouquet(ctx);
      }

      // Butterflies gliding in front of the bouquet + golden stardust trails
      this.drawButterflyTrails(ctx);
      this.drawButterflyLayer(ctx, true);

      this.drawAmbientParticles(ctx, bouquetVis);
      this.drawTapEffects(ctx);

      this.rafId = requestAnimationFrame(this.tick);
    }
  }

  window.AsciiBouquetEngine = AsciiBouquetEngine;
})();
