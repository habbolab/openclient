function buildAdaptiveBezier(i, e, t, r, a, s, o, d, c, f) {
  let b = Math.min(0.99, Math.max(0, f ?? GraphicsContextSystemExport.defaultOptions.bezierSmoothness));
  let _ = (__L_r - b) / 1;
  _ *= _;
  begin(e, t, r, a, s, o, d, c, i, _);
  return i;
}
function begin(i, e, t, r, a, s, o, d, c, f) {
  recursive(i, e, t, r, a, s, o, d, c, f, 0);
  c.push(o, d);
}
function recursive(i, e, t, r, a, s, o, d, c, f, l) {
  if (l > __P_r) return;
  let b = Math.PI;
  let _ = (i + t) / 2;
  let u = (e + r) / 2;
  let p = (t + a) / 2;
  let m = (r + s) / 2;
  let v = (a + o) / 2;
  let w = (s + d) / 2;
  let I = (_ + p) / 2;
  let C = (u + m) / 2;
  let W = (p + v) / 2;
  let T = (m + w) / 2;
  let k = (I + W) / 2;
  let S = (C + T) / 2;
  if (l > 0) {
    let V = o - i;
    let z = d - e;
    let X = Math.abs((t - o) * z - (r - d) * V);
    let Y = Math.abs((a - o) * z - (s - d) * V);
    let te;
    let J;
    if (X > fltEpsilon && Y > fltEpsilon) {
      if ((X + Y) * (X + Y) <= f * (V * V + z * z)) {
        if (angleTolerance < ___He) {
          c.push(k, S);
          return;
        }
        let ce = Math.atan2(s - r, a - t);
        te = Math.abs(ce - Math.atan2(r - e, t - i));
        J = Math.abs(Math.atan2(d - s, o - a) - ce);
        if (te >= b) {
          te = 2 * b - te;
        }
        if (J >= b) {
          J = 2 * b - J;
        }
        if (te + J < angleTolerance) {
          c.push(k, S);
          return;
        }
        if (cuspLimit !== 0) {
          if (te > cuspLimit) {
            c.push(t, r);
            return;
          }
          if (J > cuspLimit) {
            c.push(a, s);
            return;
          }
        }
      }
    } else if (X > fltEpsilon) {
      if (X * X <= f * (V * V + z * z)) {
        if (angleTolerance < ___He) {
          c.push(k, S);
          return;
        }
        te = Math.abs(Math.atan2(s - r, a - t) - Math.atan2(r - e, t - i));
        if (te >= b) {
          te = 2 * b - te;
        }
        if (te < angleTolerance) {
          c.push(t, r);
          c.push(a, s);
          return;
        }
        if (cuspLimit !== 0 && te > cuspLimit) {
          c.push(t, r);
          return;
        }
      }
    } else if (Y > fltEpsilon) {
      if (Y * Y <= f * (V * V + z * z)) {
        if (angleTolerance < ___He) {
          c.push(k, S);
          return;
        }
        te = Math.abs(Math.atan2(d - s, o - a) - Math.atan2(s - r, a - t));
        if (te >= b) {
          te = 2 * b - te;
        }
        if (te < angleTolerance) {
          c.push(t, r);
          c.push(a, s);
          return;
        }
        if (cuspLimit !== 0 && te > cuspLimit) {
          c.push(a, s);
          return;
        }
      }
    } else if (((V = k - (i + o) / 2), (z = S - (e + d) / 2), V * V + z * z <= f)) {
      c.push(k, S);
      return;
    }
  }
  recursive(i, e, _, u, I, C, k, S, c, f, l + 1);
  recursive(k, S, W, T, v, w, o, d, c, f, l + 1);
}
var __P_r;
var fltEpsilon;
var __L_r;
var ___He;
var angleTolerance;
var cuspLimit;
var initBuildAdaptiveBezier = __esm(() => {
  "use strict";

  initGraphicsContextSystem();
  __P_r = 8;
  fltEpsilon = 11920929e-14;
  __L_r = 1;
  ___He = 0.01;
  angleTolerance = 0;
  cuspLimit = 0;
  __name(buildAdaptiveBezier, "buildAdaptiveBezier");
  __name(begin, "begin");
  __name(recursive, "recursive");
});
