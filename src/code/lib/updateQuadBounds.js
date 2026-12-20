function updateQuadBounds(bounds, anchor, texture) {
  let { width: orig, height: orig2 } = texture.orig;
  let trim = texture.trim;
  if (trim) {
    let width = trim.width;
    let height = trim.height;
    bounds.minX = trim.x - anchor._x * orig;
    bounds.maxX = bounds.minX + width;
    bounds.minY = trim.y - anchor._y * orig2;
    bounds.maxY = bounds.minY + height;
  } else {
    bounds.minX = -anchor._x * orig;
    bounds.maxX = bounds.minX + orig;
    bounds.minY = -anchor._y * orig2;
    bounds.maxY = bounds.minY + orig2;
  }
}
var initUpdateQuadBounds = __esm(() => {
  "use strict";

  __name(updateQuadBounds, "updateQuadBounds");
});
