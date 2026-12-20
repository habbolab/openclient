function getGeometryBounds(i, e, t) {
  let attribute = i.getAttribute(e);
  if (!attribute) {
    t.minX = 0;
    t.minY = 0;
    t.maxX = 0;
    t.maxY = 0;
    return t;
  }
  let data = attribute.buffer.data;
  let s = 1 / 0;
  let o = 1 / 0;
  let d = -1 / 0;
  let c = -1 / 0;
  let BYTES_PER_ELEMENT = data.BYTES_PER_ELEMENT;
  let l = (attribute.offset || 0) / BYTES_PER_ELEMENT;
  let b = (attribute.stride || 8) / BYTES_PER_ELEMENT;
  for (let i = l; i < data.length; i += b) {
    let u = data[i];
    let p = data[i + 1];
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
