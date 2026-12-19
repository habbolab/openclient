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
      let W = w + 1 < b ? v + 1 : -1;
      let T = I > 0 ? v - b : -1;
      let k = I + 1 < _ ? v + b : -1;
      let S = [C, W, T, k];
      let V = C >= 0 && C < u && p[C] === 1;
      let z = W >= 0 && W < u && p[W] === 1;
      let X = T >= 0 && T < u && p[T] === 1;
      let Y = k >= 0 && k < u && p[k] === 1;
      let te = 0;
      let J = -1;
      for (let Ue of S)
        if (Ue >= 0 && Ue < u && p[Ue] === 1) {
          te++;
          J = Ue;
        }
      if (te === 0 || te >= 3 || (V && z) || (X && Y)) continue;
      if (te === 2) {
        m[v] = Math.max(m[v], a);
        continue;
      }
      let ce = false;
      if (J === C) {
        let Ue = w + 1 < b && I > 0 ? v - b + 1 : -1;
        let me = w + 1 < b && I + 1 < _ ? v + b + 1 : -1;
        ce = (Ue >= 0 && p[Ue] === 1) || (me >= 0 && p[me] === 1);
      } else if (J === W) {
        let Ue = w > 0 && I > 0 ? v - b - 1 : -1;
        let me = w > 0 && I + 1 < _ ? v + b - 1 : -1;
        ce = (Ue >= 0 && p[Ue] === 1) || (me >= 0 && p[me] === 1);
      } else if (J === T) {
        let Ue = w > 0 && I + 1 < _ ? v + b - 1 : -1;
        let me = w + 1 < b && I + 1 < _ ? v + b + 1 : -1;
        ce = (Ue >= 0 && p[Ue] === 1) || (me >= 0 && p[me] === 1);
      } else if (J === k) {
        let Ue = w > 0 && I > 0 ? v - b - 1 : -1;
        let me = w + 1 < b && I > 0 ? v - b + 1 : -1;
        ce = (Ue >= 0 && p[Ue] === 1) || (me >= 0 && p[me] === 1);
      }
      if (!ce) {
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
