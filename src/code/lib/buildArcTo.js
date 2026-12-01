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
  let E = v * b + w * f;
  let R = v * l + w * c;
  let k = f * (w + I);
  let S = c * (w + I);
  let G = b * (v + C);
  let z = l * (v + C);
  let Y = Math.atan2(S - R, k - E);
  let X = Math.atan2(z - R, G - E);
  buildArc(i, E + e, R + t, s, Y, X, f * l > b * c);
}
var initBuildArcTo = __esm(() => {
  "use strict";

  initBuildArc();
  __name(buildArcTo, "buildArcTo");
});
