function buildAdaptiveQuadratic(points, startX, startY, controlX, controlY, endX, endY, smoothness) {
  let clampedSmoothness = Math.min(
    0.99,
    Math.max(0, smoothness ?? GraphicsContextSystemExport.defaultOptions.bezierSmoothness),
  );
  let distanceToleranceSquared = (QUADRATIC_PATH_DISTANCE_EPSILON - clampedSmoothness) / 1;
  distanceToleranceSquared *= distanceToleranceSquared;
  beginAdaptiveQuadratic(startX, startY, controlX, controlY, endX, endY, points, distanceToleranceSquared);
  return points;
}
function beginAdaptiveQuadratic(startX, startY, controlX, controlY, endX, endY, points, distanceTolerance) {
  recursiveAdaptiveQuadratic(points, startX, startY, controlX, controlY, endX, endY, distanceTolerance, 0);
  points.push(endX, endY);
}
function recursiveAdaptiveQuadratic(points, x1, y1, x2, y2, x3, y3, distanceTolerance, level) {
  if (level > QUADRATIC_RECURSION_LIMIT) return;
  let pi = Math.PI;
  let x12 = (x1 + x2) / 2;
  let y12 = (y1 + y2) / 2;
  let x23 = (x2 + x3) / 2;
  let y23 = (y2 + y3) / 2;
  let x123 = (x12 + x23) / 2;
  let y123 = (y12 + y23) / 2;
  let deltaX = x3 - x1;
  let deltaY = y3 - y1;
  let cross = Math.abs((x2 - x3) * deltaY - (y2 - y3) * deltaX);
  if (cross > quadraticFltEpsilon) {
    if (cross * cross <= distanceTolerance * (deltaX * deltaX + deltaY * deltaY)) {
      if (quadraticAngleTolerance < quadraticCurveAngleToleranceEpsilon) {
        points.push(x123, y123);
        return;
      }
      let angleDelta = Math.abs(Math.atan2(y3 - y2, x3 - x2) - Math.atan2(y2 - y1, x2 - x1));
      if (angleDelta >= pi) {
        angleDelta = 2 * pi - angleDelta;
      }
      if (angleDelta < quadraticAngleTolerance) {
        points.push(x123, y123);
        return;
      }
    }
  } else if (
    ((deltaX = x123 - (x1 + x3) / 2),
    (deltaY = y123 - (y1 + y3) / 2),
    deltaX * deltaX + deltaY * deltaY <= distanceTolerance)
  ) {
    points.push(x123, y123);
    return;
  }
  recursiveAdaptiveQuadratic(points, x1, y1, x12, y12, x123, y123, distanceTolerance, level + 1);
  recursiveAdaptiveQuadratic(points, x123, y123, x23, y23, x3, y3, distanceTolerance, level + 1);
}
var QUADRATIC_RECURSION_LIMIT;
var quadraticFltEpsilon;
var QUADRATIC_PATH_DISTANCE_EPSILON;
var quadraticCurveAngleToleranceEpsilon;
var quadraticAngleTolerance;
var initBuildAdaptiveQuadratic = __esm(() => {
  "use strict";

  initGraphicsContextSystem();
  QUADRATIC_RECURSION_LIMIT = 8;
  quadraticFltEpsilon = 11920929e-14;
  QUADRATIC_PATH_DISTANCE_EPSILON = 1;
  quadraticCurveAngleToleranceEpsilon = 0.01;
  quadraticAngleTolerance = 0;
  __name(buildAdaptiveQuadratic, "buildAdaptiveQuadratic");
  __name(beginAdaptiveQuadratic, "begin");
  __name(recursiveAdaptiveQuadratic, "recursive");
});
