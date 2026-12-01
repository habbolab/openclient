function buildArc(i, e, t, r, a, s, o, d) {
  let c = Math.abs(a - s);
  if ((!o && a > s) || (o && s > a)) {
    c = 2 * Math.PI - c;
  }
  if (!d) {
    d = Math.max(6, Math.floor(6 * Math.pow(r, 1 / 3) * (c / Math.PI)));
  }
  d = Math.max(d, 3);
  let f = c / d;
  let l = a;
  f *= o ? -1 : 1;
  for (let b = 0; b < d + 1; b++) {
    let _ = Math.cos(l);
    let u = Math.sin(l);
    let p = e + _ * r;
    let m = t + u * r;
    i.push(p, m);
    l += f;
  }
}
var initBuildArc = __esm(() => {
  "use strict";

  __name(buildArc, "buildArc");
});
