function getGeometryBounds(geometry, attributeId, bounds) {
  let attribute = geometry.getAttribute(attributeId);
  if (!attribute) {
    bounds.minX = 0;
    bounds.minY = 0;
    bounds.maxX = 0;
    bounds.maxY = 0;
    return bounds;
  }
  let data = attribute.buffer.data;
  let minX = 1 / 0;
  let minY = 1 / 0;
  let maxX = -1 / 0;
  let maxY = -1 / 0;
  let BYTES_PER_ELEMENT = data.BYTES_PER_ELEMENT;
  let offset = (attribute.offset || 0) / BYTES_PER_ELEMENT;
  let stride = (attribute.stride || 8) / BYTES_PER_ELEMENT;
  for (let i = offset; i < data.length; i += stride) {
    let x = data[i];
    let y = data[i + 1];
    if (x > maxX) {
      maxX = x;
    }
    if (y > maxY) {
      maxY = y;
    }
    if (x < minX) {
      minX = x;
    }
    if (y < minY) {
      minY = y;
    }
  }
  bounds.minX = minX;
  bounds.minY = minY;
  bounds.maxX = maxX;
  bounds.maxY = maxY;
  return bounds;
}
var initGetGeometryBounds = __esm(() => {
  "use strict";

  __name(getGeometryBounds, "getGeometryBounds");
});
