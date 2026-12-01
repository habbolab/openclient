function buildUvs(i, e, t, r, a, s, o, d = null) {
  let c = 0;
  t *= e;
  a *= s;
  let f = d.a;
  let l = d.b;
  let b = d.c;
  let _ = d.d;
  let u = d.tx;
  let p = d.ty;
  for (; c < o;) {
    let m = i[t];
    let v = i[t + 1];
    r[a] = f * m + b * v + u;
    r[a + 1] = l * m + _ * v + p;
    a += s;
    t += e;
    c++;
  }
}
function buildSimpleUvs(i, e, t, r) {
  let a = 0;
  for (e *= t; a < r;) {
    i[e] = 0;
    i[e + 1] = 0;
    e += t;
    a++;
  }
}
var initBuildUvs = __esm(() => {
  "use strict";

  __name(buildUvs, "buildUvs");
  __name(buildSimpleUvs, "buildSimpleUvs");
});
