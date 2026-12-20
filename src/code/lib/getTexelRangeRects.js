function getTexelRangeRects(start, end, width, height, rects) {
  start = Math.max(0, start);
  end = Math.min(end, width * height);
  if (start >= end) return 0;
  let startRow = Math.floor(start / width);
  let startColumn = start - startRow * width;
  let endRow = Math.floor(end / width);
  let endColumn = end - endRow * width;
  if (startRow === endRow) {
    rects[0].set(startColumn, startRow, endColumn - startColumn, 1);
    return 1;
  }
  let count = 0;
  let fullRowStart = startRow;
  if (startColumn > 0) {
    rects[count++].set(startColumn, startRow, width - startColumn, 1);
    fullRowStart++;
  }
  if (endRow > fullRowStart) {
    rects[count++].set(0, fullRowStart, width, endRow - fullRowStart);
  }
  if (endColumn > 0) {
    rects[count++].set(0, endRow, endColumn, 1);
  }
  return count;
}
var initGetTexelRangeRects = __esm(() => {
  "use strict";

  __name(getTexelRangeRects, "getTexelRangeRects");
});
