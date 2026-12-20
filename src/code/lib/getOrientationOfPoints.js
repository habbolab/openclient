function getOrientationOfPoints(points) {
  let length = points.length;
  if (length < 6) return 1;
  let area = 0;
  for (let i = 0, prevX = points[length - 2], prevY = points[length - 1]; i < length; i += 2) {
    let pointX = points[i];
    let pointY = points[i + 1];
    area += (pointX - prevX) * (pointY + prevY);
    prevX = pointX;
    prevY = pointY;
  }
  return area < 0 ? -1 : 1;
}
var initGetOrientationOfPoints = __esm(() => {
  "use strict";

  __name(getOrientationOfPoints, "getOrientationOfPoints");
});
