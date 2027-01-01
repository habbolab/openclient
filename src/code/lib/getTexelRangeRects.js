function getTexelRangeRects(start, e, t, r, rects, n) {
  let o = t * r;
  let d = Math.max(0, start);
  let c = 0;
  for (e = Math.min(e, o * rects); d < e;) {
    let f = n[c++];
    let l = e - d;
    f.x = d % t;
    f.y = Math.floor(d / t) % r;
    f.z = Math.floor(d / o);
    f.width = t;
    f.height = 1;
    f.depthOrArrayLayers = 1;
    if (f.x > 0 || l < t) {
      f.width = Math.min(t - f.x, l);
    } else {
      if (f.y > 0 || l < o) {
        f.height = Math.min(r - f.y, Math.floor(l / t));
      } else {
        f.height = r;
        f.depthOrArrayLayers = Math.floor(l / o);
      }
    }
    d += f.width * f.height * f.depthOrArrayLayers;
  }
  return c;
}
var initGetTexelRangeRects = __esm(() => {
  "use strict";

  __name(getTexelRangeRects, "getTexelRangeBoxes");
});
