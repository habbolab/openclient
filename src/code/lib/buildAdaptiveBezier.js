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
  let E = (p + v) / 2;
  let R = (m + w) / 2;
  let k = (I + E) / 2;
  let S = (C + R) / 2;
  if (l > 0) {
    let G = o - i;
    let z = d - e;
    let Y = Math.abs((t - o) * z - (r - d) * G);
    let X = Math.abs((a - o) * z - (s - d) * G);
    let ee;
    let te;
    if (Y > fltEpsilon && X > fltEpsilon) {
      if ((Y + X) * (Y + X) <= f * (G * G + z * z)) {
        if (angleTolerance < ___He) {
          c.push(k, S);
          return;
        }
        let oe = Math.atan2(s - r, a - t);
        ee = Math.abs(oe - Math.atan2(r - e, t - i));
        te = Math.abs(Math.atan2(d - s, o - a) - oe);
        if (ee >= b) {
          ee = 2 * b - ee;
        }
        if (te >= b) {
          te = 2 * b - te;
        }
        if (ee + te < angleTolerance) {
          c.push(k, S);
          return;
        }
        if (cuspLimit !== 0) {
          if (ee > cuspLimit) {
            c.push(t, r);
            return;
          }
          if (te > cuspLimit) {
            c.push(a, s);
            return;
          }
        }
      }
    } else if (Y > fltEpsilon) {
      if (Y * Y <= f * (G * G + z * z)) {
        if (angleTolerance < ___He) {
          c.push(k, S);
          return;
        }
        ee = Math.abs(Math.atan2(s - r, a - t) - Math.atan2(r - e, t - i));
        if (ee >= b) {
          ee = 2 * b - ee;
        }
        if (ee < angleTolerance) {
          c.push(t, r);
          c.push(a, s);
          return;
        }
        if (cuspLimit !== 0 && ee > cuspLimit) {
          c.push(t, r);
          return;
        }
      }
    } else if (X > fltEpsilon) {
      if (X * X <= f * (G * G + z * z)) {
        if (angleTolerance < ___He) {
          c.push(k, S);
          return;
        }
        ee = Math.abs(Math.atan2(d - s, o - a) - Math.atan2(s - r, a - t));
        if (ee >= b) {
          ee = 2 * b - ee;
        }
        if (ee < angleTolerance) {
          c.push(t, r);
          c.push(a, s);
          return;
        }
        if (cuspLimit !== 0 && ee > cuspLimit) {
          c.push(a, s);
          return;
        }
      }
    } else if (((G = k - (i + o) / 2), (z = S - (e + d) / 2), G * G + z * z <= f)) {
      c.push(k, S);
      return;
    }
  }
  recursive(i, e, _, u, I, C, k, S, c, f, l + 1);
  recursive(k, S, E, R, v, w, o, d, c, f, l + 1);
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
