function calculateProjection(i, e, t, r, a, s) {
  let o = s ? 1 : -1;
  i.identity();
  i.a = (1 / r) * 2;
  i.d = o * ((1 / a) * 2);
  i.tx = -1 - e * i.a;
  i.ty = -o - t * i.d;
  return i;
}
var initCalculateProjection = __esm(() => {
  "use strict";

  __name(calculateProjection, "calculateProjection");
});
