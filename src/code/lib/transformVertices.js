function transformVertices(i, e, t, r, a) {
  let s = e.a;
  let o = e.b;
  let d = e.c;
  let c = e.d;
  let f = e.tx;
  let l = e.ty;
  if (!t) {
    t = 0;
  }
  if (!r) {
    r = 2;
  }
  if (!a) {
    a = i.length / r - t;
  }
  let b = t * r;
  for (let _ = 0; _ < a; _++) {
    let u = i[b];
    let p = i[b + 1];
    i[b] = s * u + d * p + f;
    i[b + 1] = o * u + c * p + l;
    b += r;
  }
}
var initTransformVertices = __esm(() => {
  "use strict";

  __name(transformVertices, "transformVertices");
});
