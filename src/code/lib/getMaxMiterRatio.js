function getMaxMiterRatio(graphicsPath, miterLimit) {
  let maxRatio = 1;
  let shapePrimitives = graphicsPath.shapePath.shapePrimitives;
  for (let i = 0; i < shapePrimitives.length; i++) {
    let shape = shapePrimitives[i].shape;
    if (shape.type !== "polygon") continue;
    let points = shape.points;
    let length = points.length;
    if (length < 6) continue;
    let closePath = shape.closePath;
    for (let j = 0; j < length; j += 2) {
      if (!closePath && (j === 0 || j === length - 2)) continue;
      let prevIndex = (j - 2 + length) % length;
      let nextIndex = (j + 2) % length;
      let prevX = points[prevIndex];
      let prevY = points[prevIndex + 1];
      let pointX = points[j];
      let pointY = points[j + 1];
      let nextX = points[nextIndex];
      let nextY = points[nextIndex + 1];
      let toPrevX = prevX - pointX;
      let toPrevY = prevY - pointY;
      let toNextX = nextX - pointX;
      let toNextY = nextY - pointY;
      let prevLengthSq = toPrevX * toPrevX + toPrevY * toPrevY;
      let nextLengthSq = toNextX * toNextX + toNextY * toNextY;
      if (prevLengthSq < 1e-12 || nextLengthSq < 1e-12) continue;
      let cosAngle = (toPrevX * toNextX + toPrevY * toNextY) / Math.sqrt(prevLengthSq * nextLengthSq);
      if (cosAngle < -1) {
        cosAngle = -1;
      } else {
        if (cosAngle > 1) {
          cosAngle = 1;
        }
      }
      let sinHalfAngle = Math.sqrt((1 - cosAngle) * 0.5);
      if (sinHalfAngle < 1e-6) continue;
      let ratio = Math.min(1 / sinHalfAngle, miterLimit);
      if (ratio > maxRatio) {
        maxRatio = ratio;
      }
    }
  }
  return maxRatio;
}
var initGetMaxMiterRatio = __esm(() => {
  "use strict";

  __name(getMaxMiterRatio, "getMaxMiterRatio");
});
