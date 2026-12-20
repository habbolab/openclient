function updateQuadBounds(i, e, t) {
  let { width: orig, height: orig2 } = t.orig;
  let trim = t.trim;
  if (trim) {
    let width = trim.width;
    let height = trim.height;
    i.minX = trim.x - e._x * orig;
    i.maxX = i.minX + width;
    i.minY = trim.y - e._y * orig2;
    i.maxY = i.minY + height;
  } else {
    i.minX = -e._x * orig;
    i.maxX = i.minX + orig;
    i.minY = -e._y * orig2;
    i.maxY = i.minY + orig2;
  }
}
var initUpdateQuadBounds = __esm(() => {
  "use strict";

  __name(updateQuadBounds, "updateQuadBounds");
});
