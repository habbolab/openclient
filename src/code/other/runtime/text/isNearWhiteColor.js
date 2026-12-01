function isNearWhiteColor(i) {
  let e = toRgb24(i);
  let t = (e >>> 16) & 255;
  let r = (e >>> 8) & 255;
  let a = e & 255;
  return t > 200 && r > 200 && a > 200;
}
__name(isNearWhiteColor, "isNearWhiteColor");
function thresholdGlyphCoverage(i, e, t = {}) {
  let r = clampColorChannel(t.threshold ?? 96);
  let a = clampColorChannel(t.haloAlpha ?? Math.round(0.3 * 255));
  let s = t.cornerHalo === true;
  let o = toRgb24(e);
  let d = (o >>> 16) & 255;
  let c = (o >>> 8) & 255;
  let f = o & 255;
  let l = i.data;
  let b = Math.max(1, Math.trunc(i.width));
  let _ = Math.max(1, Math.trunc(i.height));
  let u = Math.min(b * _, Math.trunc(l.length / 4));
  let p = new Uint8Array(u);
  let m = new Uint8ClampedArray(u);
  for (let v = 0; v < u; v++)
    if (l[v * 4 + 3] >= r) {
      p[v] = 1;
      m[v] = 255;
    }
  if (s)
    for (let v = 0; v < u; v++) {
      if (p[v] === 1) continue;
      let w = v % b;
      let I = Math.trunc(v / b);
      let C = w > 0 ? v - 1 : -1;
      let E = w + 1 < b ? v + 1 : -1;
      let R = I > 0 ? v - b : -1;
      let k = I + 1 < _ ? v + b : -1;
      let S = [C, E, R, k];
      let G = C >= 0 && C < u && p[C] === 1;
      let z = E >= 0 && E < u && p[E] === 1;
      let Y = R >= 0 && R < u && p[R] === 1;
      let X = k >= 0 && k < u && p[k] === 1;
      let ee = 0;
      let te = -1;
      for (let He of S)
        if (He >= 0 && He < u && p[He] === 1) {
          ee++;
          te = He;
        }
      if (ee === 0 || ee >= 3 || (G && z) || (Y && X)) continue;
      if (ee === 2) {
        m[v] = Math.max(m[v], a);
        continue;
      }
      let oe = false;
      if (te === C) {
        let He = w + 1 < b && I > 0 ? v - b + 1 : -1;
        let le = w + 1 < b && I + 1 < _ ? v + b + 1 : -1;
        oe = (He >= 0 && p[He] === 1) || (le >= 0 && p[le] === 1);
      } else if (te === E) {
        let He = w > 0 && I > 0 ? v - b - 1 : -1;
        let le = w > 0 && I + 1 < _ ? v + b - 1 : -1;
        oe = (He >= 0 && p[He] === 1) || (le >= 0 && p[le] === 1);
      } else if (te === R) {
        let He = w > 0 && I + 1 < _ ? v + b - 1 : -1;
        let le = w + 1 < b && I + 1 < _ ? v + b + 1 : -1;
        oe = (He >= 0 && p[He] === 1) || (le >= 0 && p[le] === 1);
      } else if (te === k) {
        let He = w > 0 && I > 0 ? v - b - 1 : -1;
        let le = w + 1 < b && I > 0 ? v - b + 1 : -1;
        oe = (He >= 0 && p[He] === 1) || (le >= 0 && p[le] === 1);
      }
      if (!oe) {
        m[v] = Math.max(m[v], a);
      }
    }
  for (let v = 0; v < u; v++) {
    let w = v * 4;
    l[w] = d;
    l[w + 1] = c;
    l[w + 2] = f;
    l[w + 3] = m[v];
  }
}
__name(thresholdGlyphCoverage, "thresholdGlyphCoverage");
