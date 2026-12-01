function buildAdaptiveQuadratic(i, e, t, r, a, s, o, d) {
  let f = Math.min(0.99, Math.max(0, d ?? GraphicsContextSystemExport.defaultOptions.bezierSmoothness));
  let l = (__F_r - f) / 1;
  l *= l;
  beginAdaptiveQuadratic(e, t, r, a, s, o, i, l);
  return i;
}
function beginAdaptiveQuadratic(i, e, t, r, a, s, o, d) {
  recursiveAdaptiveQuadratic(o, i, e, t, r, a, s, d, 0);
  o.push(a, s);
}
function recursiveAdaptiveQuadratic(i, e, t, r, a, s, o, d, c) {
  if (c > __N_r) return;
  let f = Math.PI;
  let l = (e + r) / 2;
  let b = (t + a) / 2;
  let _ = (r + s) / 2;
  let u = (a + o) / 2;
  let p = (l + _) / 2;
  let m = (b + u) / 2;
  let v = s - e;
  let w = o - t;
  let I = Math.abs((r - s) * w - (a - o) * v);
  if (I > __O_r) {
    if (I * I <= d * (v * v + w * w)) {
      if (quadraticAngleTolerance < __H_r) {
        i.push(p, m);
        return;
      }
      let C = Math.abs(Math.atan2(o - a, s - r) - Math.atan2(a - t, r - e));
      if (C >= f) {
        C = 2 * f - C;
      }
      if (C < quadraticAngleTolerance) {
        i.push(p, m);
        return;
      }
    }
  } else if (((v = p - (e + s) / 2), (w = m - (t + o) / 2), v * v + w * w <= d)) {
    i.push(p, m);
    return;
  }
  recursiveAdaptiveQuadratic(i, e, t, l, b, p, m, d, c + 1);
  recursiveAdaptiveQuadratic(i, p, m, _, u, s, o, d, c + 1);
}
var __N_r;
var __O_r;
var __F_r;
var __H_r;
var quadraticAngleTolerance;
var initBuildAdaptiveQuadratic = __esm(() => {
  "use strict";

  initGraphicsContextSystem();
  __N_r = 8;
  __O_r = 11920929e-14;
  __F_r = 1;
  __H_r = 0.01;
  quadraticAngleTolerance = 0;
  __name(buildAdaptiveQuadratic, "buildAdaptiveQuadratic");
  __name(beginAdaptiveQuadratic, "begin");
  __name(recursiveAdaptiveQuadratic, "recursive");
});
