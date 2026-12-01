function getMaxMiterRatio(i, e) {
  let t = 1;
  let r = i.shapePath.shapePrimitives;
  for (let a = 0; a < r.length; a++) {
    let s = r[a].shape;
    if (s.type !== "polygon") continue;
    let o = s.points;
    let d = o.length;
    if (d < 6) continue;
    let c = s.closePath;
    for (let f = 0; f < d; f += 2) {
      if (!c && (f === 0 || f === d - 2)) continue;
      let l = (f - 2 + d) % d;
      let b = (f + 2) % d;
      let _ = o[l];
      let u = o[l + 1];
      let p = o[f];
      let m = o[f + 1];
      let v = o[b];
      let w = o[b + 1];
      let I = _ - p;
      let C = u - m;
      let E = v - p;
      let R = w - m;
      let k = I * I + C * C;
      let S = E * E + R * R;
      if (k < 1e-12 || S < 1e-12) continue;
      let Y = (I * E + C * R) / Math.sqrt(k * S);
      if (Y < -1) {
        Y = -1;
      } else {
        if (Y > 1) {
          Y = 1;
        }
      }
      let X = Math.sqrt((1 - Y) * 0.5);
      if (X < 1e-6) continue;
      let ee = Math.min(1 / X, e);
      if (ee > t) {
        t = ee;
      }
    }
  }
  return t;
}
var initGetMaxMiterRatio = __esm(() => {
  "use strict";

  __name(getMaxMiterRatio, "getMaxMiterRatio");
});
