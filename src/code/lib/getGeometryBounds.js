function getGeometryBounds(i, e, t) {
  let r = i.getAttribute(e);
  if (!r) {
    t.minX = 0;
    t.minY = 0;
    t.maxX = 0;
    t.maxY = 0;
    return t;
  }
  let a = r.buffer.data;
  let s = 1 / 0;
  let o = 1 / 0;
  let d = -1 / 0;
  let c = -1 / 0;
  let f = a.BYTES_PER_ELEMENT;
  let l = (r.offset || 0) / f;
  let b = (r.stride || 8) / f;
  for (let _ = l; _ < a.length; _ += b) {
    let u = a[_];
    let p = a[_ + 1];
    if (u > d) {
      d = u;
    }
    if (p > c) {
      c = p;
    }
    if (u < s) {
      s = u;
    }
    if (p < o) {
      o = p;
    }
  }
  t.minX = s;
  t.minY = o;
  t.maxX = d;
  t.maxY = c;
  return t;
}
var initGetGeometryBounds = __esm(() => {
  "use strict";

  __name(getGeometryBounds, "getGeometryBounds");
});
