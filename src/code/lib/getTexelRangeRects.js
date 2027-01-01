function getTexelRangeRects(start, end, width, height, rects, outRects) {
  let layerSize = width * height;
  let cursor = Math.max(0, start);
  let rectCount = 0;
  for (end = Math.min(end, layerSize * rects); cursor < end;) {
    let rect = outRects[rectCount++];
    let remaining = end - cursor;
    rect.x = cursor % width;
    rect.y = Math.floor(cursor / width) % height;
    rect.z = Math.floor(cursor / layerSize);
    rect.width = width;
    rect.height = 1;
    rect.depthOrArrayLayers = 1;
    if (rect.x > 0 || remaining < width) {
      rect.width = Math.min(width - rect.x, remaining);
    } else {
      if (rect.y > 0 || remaining < layerSize) {
        rect.height = Math.min(height - rect.y, Math.floor(remaining / width));
      } else {
        rect.height = height;
        rect.depthOrArrayLayers = Math.floor(remaining / layerSize);
      }
    }
    cursor += rect.width * rect.height * rect.depthOrArrayLayers;
  }
  return rectCount;
}
var initGetTexelRangeRects = __esm(() => {
  "use strict";

  __name(getTexelRangeRects, "getTexelRangeBoxes");
});
