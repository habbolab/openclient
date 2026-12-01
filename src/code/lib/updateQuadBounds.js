function updateQuadBounds(i, e, t) {
  let { width: r, height: a } = t.orig;
  let s = t.trim;
  if (s) {
    let o = s.width;
    let d = s.height;
    i.minX = s.x - e._x * r;
    i.maxX = i.minX + o;
    i.minY = s.y - e._y * a;
    i.maxY = i.minY + d;
  } else {
    i.minX = -e._x * r;
    i.maxX = i.minX + r;
    i.minY = -e._y * a;
    i.maxY = i.minY + a;
  }
}
var initUpdateQuadBounds = __esm(() => {
  "use strict";

  __name(updateQuadBounds, "updateQuadBounds");
});
