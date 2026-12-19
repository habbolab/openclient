function buildArcTo(i, e, t, r, a, s) {
  let o = i[i.length - 2];
  let c = i[i.length - 1] - t;
  let f = o - e;
  let l = a - t;
  let b = r - e;
  let _ = Math.abs(c * b - f * l);
  if (_ < 1e-8 || s === 0) {
    if (i[i.length - 2] !== e || i[i.length - 1] !== t) {
      i.push(e, t);
    }
    return;
  }
  let u = c * c + f * f;
  let p = l * l + b * b;
  let m = c * l + f * b;
  let v = (s * Math.sqrt(u)) / _;
  let w = (s * Math.sqrt(p)) / _;
  let I = (v * m) / u;
  let C = (w * m) / p;
  let W = v * b + w * f;
  let T = v * l + w * c;
  let k = f * (w + I);
  let S = c * (w + I);
  let V = b * (v + C);
  let z = l * (v + C);
  let X = Math.atan2(S - T, k - W);
  let Y = Math.atan2(z - T, V - W);
  buildArc(i, W + e, T + t, s, X, Y, f * l > b * c);
}
var initBuildArcTo = __esm(() => {
  "use strict";

  initBuildArc();
  __name(buildArcTo, "buildArcTo");
});
