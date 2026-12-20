function squaredDistanceToLineSegment(pointX, pointY, startX, startY, endX, endY) {
  let offsetX = pointX - startX;
  let offsetY = pointY - startY;
  let segmentX = endX - startX;
  let segmentY = endY - startY;
  let dot = offsetX * segmentX + offsetY * segmentY;
  let lengthSquared = segmentX * segmentX + segmentY * segmentY;
  let projection = -1;
  if (lengthSquared !== 0) {
    projection = dot / lengthSquared;
  }
  let closestX;
  let closestY;
  if (projection < 0) {
    closestX = startX;
    closestY = startY;
  } else {
    if (projection > 1) {
      closestX = endX;
      closestY = endY;
    } else {
      closestX = startX + projection * segmentX;
      closestY = startY + projection * segmentY;
    }
  }
  let deltaX = pointX - closestX;
  let deltaY = pointY - closestY;
  return deltaX * deltaX + deltaY * deltaY;
}
var initSquaredDistanceToLineSegment = __esm(() => {
  "use strict";

  __name(squaredDistanceToLineSegment, "squaredDistanceToLineSegment");
});
