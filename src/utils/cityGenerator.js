function rng(seed) {
  let s = (seed ^ 0xdeadbeef) | 0;
  return () => { s = (Math.imul(1664525, s) + 1013904223) | 0; return (s >>> 0) / 4294967296; };
}
function hash(x, y) {
  let h = (x * 374761393) ^ (y * 668265263);
  h = ((h ^ (h >>> 13)) * 1274126177) | 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function smoothNoise(x, y) {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash(ix, iy), b = hash(ix + 1, iy), c = hash(ix, iy + 1), d = hash(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}
function fbm(x, y, octs = 5) {
  let v = 0, amp = 1, freq = 1, max = 0;
  for (let i = 0; i < octs; i++) {
    v += smoothNoise(x * freq, y * freq) * amp;
    max += amp; amp *= 0.5; freq *= 2.1;
  }
  return v / max;
}
function rectPoly(cx, cy, hw, hd) {
  return [[cx - hw, cy - hd], [cx + hw, cy - hd], [cx + hw, cy + hd], [cx - hw, cy + hd]];
}
function lShapePoly(cx, cy, hw, hd, nw, nd) {
  const x0 = cx - hw, x1 = cx + hw, y0 = cy - hd, y1 = cy + hd;
  const nx = x1 - nw, ny_ = y1 - nd;
  return [[x0, y0], [x1, y0], [x1, ny_], [nx, ny_], [nx, y1], [x0, y1]];
}
function tShapePoly(cx, cy, hw, hd, hw2, hd2) {
  return [
    [cx - hw, cy - hd2], [cx - hw2, cy - hd2], [cx - hw2, cy - hd],
    [cx + hw2, cy - hd], [cx + hw2, cy - hd2], [cx + hw, cy - hd2],
    [cx + hw, cy + hd2], [cx - hw, cy + hd2],
  ];
}
function crossPoly(cx, cy, arm, armW) {
  const a = arm, w = armW;
  return [
    [cx - w, cy - a], [cx + w, cy - a], [cx + w, cy - w], [cx + a, cy - w],
    [cx + a, cy + w], [cx + w, cy + w], [cx + w, cy + a], [cx - w, cy + a],
    [cx - w, cy + w], [cx - a, cy + w], [cx - a, cy - w], [cx - w, cy - w],
  ];
}
function hexPoly(cx, cy, r) {
  return Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
}
function octPoly(cx, cy, r) {
  return Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
}
function starPoly(cx, cy, r1, r2, pts) {
  return Array.from({ length: pts * 2 }, (_, i) => {
    const a = (i / (pts * 2)) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 === 0 ? r1 : r2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
}
const DISTRICT = { DOWNTOWN: 0, MIDTOWN: 1, SUBURB: 2, INDUSTRY: 3, PARK: 4, WATER: 5 };
const GC = {
  0: { day: [22, 28, 42], night: [12, 16, 30] },
  1: { day: [28, 30, 44], night: [16, 18, 32] },
  2: { day: [32, 36, 30], night: [16, 18, 13] },
  3: { day: [38, 30, 24], night: [22, 14, 10] },
  4: { day: [22, 55, 28], night: [10, 28, 14] },
  5: { day: [15, 45, 95], night: [8, 26, 70] },
};
function getDistrict(nx, ny) {
  const dist = Math.sqrt(nx * nx + ny * ny);
  if (ny > 0.62 && fbm(nx * 3 + 10, ny * 3 + 10, 3) > 0.40) return DISTRICT.WATER;
  if (fbm(nx * 4 + 5, ny * 4 + 20, 3) > 0.72 && dist > 0.22) return DISTRICT.PARK;
  if (nx < -0.38 && fbm(nx * 2 - 5, ny * 2 - 8, 3) > 0.46) return DISTRICT.INDUSTRY;
  if (dist < 0.13) return DISTRICT.DOWNTOWN;
  if (dist < 0.30) return DISTRICT.MIDTOWN;
  return DISTRICT.SUBURB;
}
function getMaxHeight(d) { return { 0: 500, 1: 200, 2: 60, 3: 80 }[d] ?? 50; }
function pickShape(cx, cy, bw, lr, district) {
  const t = lr();
  if (district === DISTRICT.DOWNTOWN) {
    if (t < 0.15) return crossPoly(cx, cy, bw, bw * 0.35);
    if (t < 0.28) return starPoly(cx, cy, bw, bw * 0.5, 4);
    if (t < 0.42) return hexPoly(cx, cy, bw * 0.88);
    if (t < 0.56) return octPoly(cx, cy, bw * 0.88);
    if (t < 0.70) return tShapePoly(cx, cy, bw, bw * 0.5, bw * 0.35, bw);
    if (t < 0.85) return lShapePoly(cx, cy, bw, bw, bw * 0.4, bw * 0.4);
    return rectPoly(cx, cy, bw, bw);
  }
  if (district === DISTRICT.MIDTOWN) {
    if (t < 0.30) return lShapePoly(cx, cy, bw, bw, bw * 0.4, bw * 0.4);
    if (t < 0.55) return hexPoly(cx, cy, bw * 0.88);
    if (t < 0.75) return tShapePoly(cx, cy, bw, bw * 0.5, bw * 0.4, bw);
    return rectPoly(cx, cy, bw, bw);
  }
  return rectPoly(cx, cy, bw, bw);
}
function bColor(district, lr, nightMode) {
  const v = lr();
  if (district === DISTRICT.DOWNTOWN) {
    const p = nightMode
      ? [[20 + v * 30, 50 + v * 40, 160 + v * 80], [10 + v * 20, 40 + v * 30, 140 + v * 80], [50 + v * 30, 80 + v * 40, 180 + v * 60]]
      : [[45 + v * 25, 90 + v * 30, 190 + v * 60], [60 + v * 20, 110 + v * 30, 200 + v * 50], [80 + v * 20, 130 + v * 20, 180 + v * 40], [160 + v * 60, 165 + v * 60, 175 + v * 60]];
    return p[Math.floor(v * p.length)];
  }
  if (district === DISTRICT.MIDTOWN) {
    const p = nightMode
      ? [[40 + v * 30, 50 + v * 30, 120 + v * 60]]
      : [[80 + v * 40, 85 + v * 40, 110 + v * 40], [70 + v * 30, 90 + v * 30, 130 + v * 50]];
    return p[Math.floor(v * p.length)];
  }
  if (district === DISTRICT.SUBURB) return nightMode ? [45 + v * 20, 40 + v * 20, 30 + v * 20] : [120 + v * 60, 110 + v * 50, 90 + v * 50];
  return nightMode ? [55 + v * 25, 40 + v * 20, 30 + v * 20] : [90 + v * 40, 75 + v * 35, 60 + v * 30];
}
function makeTiers(cx, cy, district, totalH, baseW, lr, nightMode) {
  const tiers = [];
  const tc = district === DISTRICT.DOWNTOWN
    ? (totalH > 300 ? 5 : totalH > 150 ? 4 : 3)
    : district === DISTRICT.MIDTOWN ? (totalH > 80 ? 3 : 2) : 1;
  const setbacks = [1.0, 0.72, 0.50, 0.34, 0.20];
  const ths = [];
  let rem = totalH;
  for (let t = 0; t < tc; t++) {
    if (t === tc - 1) { ths.push(rem); break; }
    const h = Math.floor(rem * (0.28 + lr() * 0.20));
    ths.push(h); rem -= h;
    if (rem <= 2) { ths[ths.length - 1] += rem; break; }
  }
  for (let t = 0; t < ths.length; t++) {
    const w = baseW * setbacks[t];
    const h = ths.slice(0, t + 1).reduce((a, b) => a + b, 0);
    const shape = pickShape(cx, cy, w, lr, district);
    const [r, g, b] = bColor(district, lr, nightMode);
    tiers.push({ polygon: shape, elevation: h, color: [r, g, b, 235] });
  }
  if (totalH > 80 && district === DISTRICT.DOWNTOWN) {
    const sw = baseW * 0.06;
    tiers.push({
      polygon: rectPoly(cx, cy, sw, sw),
      elevation: totalH + Math.floor(baseW * 1.6 + lr() * baseW),
      color: [220, 230, 255, 255],
    });
  }
  return tiers;
}
export function generateCity({ seed = 42, size = 520, nightMode = false }) {
  const ROAD = 18, half = size / 2, cellCount = Math.floor(size / ROAD);
  const tiers = [], roads = [], lights = [], groundPolygons = [];
  for (let ci = 0; ci < cellCount; ci++) {
    for (let cj = 0; cj < cellCount; cj++) {
      const cx = ci * ROAD - half + ROAD / 2, cy = cj * ROAD - half + ROAD / 2;
      const nx = cx / half, ny = cy / half;
      const district = getDistrict(nx, ny);
      if (district === DISTRICT.WATER || district === DISTRICT.PARK) continue;
      const cs = (ci * 9371 + cj * 104723 + seed * 31337) | 0;
      const lr = rng(cs);
      if (lr() > 0.68) continue;
      const maxH = getMaxHeight(district);
      let h = fbm(nx * 9 + seed * 0.01, ny * 9, 5) * maxH * (0.5 + lr() * 0.5);
      h = Math.max(4, h);
      const baseW = ROAD * (0.36 + lr() * 0.18);
      const bt = makeTiers(cx, cy, district, h, baseW, lr, nightMode);
      for (const t of bt) tiers.push(t);
      if (nightMode && h > 15) {
        const lr2 = rng(cs + 999);
        for (let wi = 0; wi < Math.min(Math.floor(h / 10), 12); wi++) {
          if (lr2() > 0.55) continue;
          const wz = 3 + lr2() * (h - 6);
          const warm = lr2() > 0.35;
          lights.push({
            position: [cx + (lr2() - 0.5) * baseW * 1.4, cy + (lr2() - 0.5) * baseW * 1.4, wz],
            color: warm ? [255, 215 + lr2() * 40, 100 + lr2() * 60, 200] : [140, 185, 255, 180],
          });
        }
        if (h > 80) lights.push({ position: [cx, cy, h + 2], color: [255, 60, 60, 240] });
        if (h > 200) {
          lights.push({ position: [cx + 1, cy, h * 0.5], color: [80, 180, 255, 180] });
          lights.push({ position: [cx, cy - 1, h * 0.75], color: [255, 160, 40, 180] });
        }
      }
    }
  }
  const roadSegs = Math.floor(size / ROAD);
  for (let ri = 0; ri <= roadSegs; ri++) {
    const wx = ri * ROAD - half;
    roads.push({ from: [wx, -half, 0.2], to: [wx, half, 0.2], highway: false });
  }
  for (let rj = 0; rj <= roadSegs; rj++) {
    const wy = rj * ROAD - half;
    roads.push({ from: [-half, wy, 0.2], to: [half, wy, 0.2], highway: false });
  }
  const hwA = [0.3, 0.9, 1.55, 2.2];
  for (const ang of hwA) {
    for (let i = 0; i < 35; i++) {
      const t0 = i / 35, t1 = (i + 1) / 35;
      const c0 = (fbm(Math.cos(ang + t0) * 2.5, Math.sin(ang + t0) * 2.5, 3) - 0.5) * 18;
      const c1 = (fbm(Math.cos(ang + t1) * 2.5, Math.sin(ang + t1) * 2.5, 3) - 0.5) * 18;
      const r = half * 0.95;
      roads.push({
        from: [Math.cos(ang + t0 * Math.PI * 0.6) * r * t0 + c0, Math.sin(ang + t0 * Math.PI * 0.6) * r * t0 + c0 * 0.5, 1.5],
        to: [Math.cos(ang + t1 * Math.PI * 0.6) * r * t1 + c1, Math.sin(ang + t1 * Math.PI * 0.6) * r * t1 + c1 * 0.5, 1.5],
        highway: true,
      });
    }
  }
  const gn = Math.floor(size / ROAD);
  for (let gi = 0; gi < gn; gi++) {
    for (let gj = 0; gj < gn; gj++) {
      const gx = gi * ROAD - half, gy = gj * ROAD - half;
      const d = getDistrict((gx + ROAD / 2) / half, (gy + ROAD / 2) / half);
      const col = GC[d] ?? GC[2];
      const c = nightMode ? col.night : col.day;
      groundPolygons.push({ contour: [[gx, gy], [gx + ROAD, gy], [gx + ROAD, gy + ROAD], [gx, gy + ROAD]], color: [...c, 255] });
    }
  }
  return { tiers, roads, lights, groundPolygons };
}
