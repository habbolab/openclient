function squaredDistanceToLineSegment(i, e, t, r, a, s) {
  let o = i - t;
  let d = e - r;
  let c = a - t;
  let f = s - r;
  let l = o * c + d * f;
  let b = c * c + f * f;
  let _ = -1;
  if (b !== 0) {
    _ = l / b;
  }
  let u;
  let p;
  if (_ < 0) {
    u = t;
    p = r;
  } else {
    if (_ > 1) {
      u = a;
      p = s;
    } else {
      u = t + _ * c;
      p = r + _ * f;
    }
  }
  let m = i - u;
  let v = e - p;
  return m * m + v * v;
}
var initSquaredDistanceToLineSegment = __esm(() => {
  "use strict";

  __name(squaredDistanceToLineSegment, "squaredDistanceToLineSegment");
});
