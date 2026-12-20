function updateQuadBounds(bounds, anchor, texture) {
  let { width: origWidth, height: origHeight } = texture.orig;
  let trim = texture.trim;
  if (trim) {
    let width = trim.width;
    let height = trim.height;
    bounds.minX = trim.x - anchor._x * origWidth;
    bounds.maxX = bounds.minX + width;
    bounds.minY = trim.y - anchor._y * origHeight;
    bounds.maxY = bounds.minY + height;
  } else {
    bounds.minX = -anchor._x * origWidth;
    bounds.maxX = bounds.minX + origWidth;
    bounds.minY = -anchor._y * origHeight;
    bounds.maxY = bounds.minY + origHeight;
  }
}
var initUpdateQuadBounds = __esm(() => {
  "use strict";

  __name(updateQuadBounds, "updateQuadBounds");
});
