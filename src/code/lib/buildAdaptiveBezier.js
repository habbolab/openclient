function buildAdaptiveBezier(
  points,
  startX,
  startY,
  controlX1,
  controlY1,
  controlX2,
  controlY2,
  endX,
  endY,
  smoothness,
) {
  let clampedSmoothness = Math.min(
    0.99,
    Math.max(0, smoothness ?? GraphicsContextSystemExport.defaultOptions.bezierSmoothness),
  );
  let distanceToleranceSquared = (PATH_DISTANCE_EPSILON - clampedSmoothness) / 1;
  distanceToleranceSquared *= distanceToleranceSquared;
  begin(startX, startY, controlX1, controlY1, controlX2, controlY2, endX, endY, points, distanceToleranceSquared);
  return points;
}
function begin(startX, startY, controlX1, controlY1, controlX2, controlY2, endX, endY, points, distanceTolerance) {
  recursive(startX, startY, controlX1, controlY1, controlX2, controlY2, endX, endY, points, distanceTolerance, 0);
  points.push(endX, endY);
}
function recursive(x1, y1, x2, y2, x3, y3, x4, y4, points, distanceTolerance, level) {
  if (level > RECURSION_LIMIT) return;
  let pi = Math.PI;
  let x12 = (x1 + x2) / 2;
  let y12 = (y1 + y2) / 2;
  let x23 = (x2 + x3) / 2;
  let y23 = (y2 + y3) / 2;
  let x34 = (x3 + x4) / 2;
  let y34 = (y3 + y4) / 2;
  let x123 = (x12 + x23) / 2;
  let y123 = (y12 + y23) / 2;
  let x234 = (x23 + x34) / 2;
  let y234 = (y23 + y34) / 2;
  let x1234 = (x123 + x234) / 2;
  let y1234 = (y123 + y234) / 2;
  if (level > 0) {
    let deltaX = x4 - x1;
    let deltaY = y4 - y1;
    let startCross = Math.abs((x2 - x4) * deltaY - (y2 - y4) * deltaX);
    let endCross = Math.abs((x3 - x4) * deltaY - (y3 - y4) * deltaX);
    let firstAngleDelta;
    let secondAngleDelta;
    if (startCross > fltEpsilon && endCross > fltEpsilon) {
      if (
        (startCross + endCross) * (startCross + endCross) <=
        distanceTolerance * (deltaX * deltaX + deltaY * deltaY)
      ) {
        if (angleTolerance < curveAngleToleranceEpsilon) {
          points.push(x1234, y1234);
          return;
        }
        let middleAngle = Math.atan2(y3 - y2, x3 - x2);
        firstAngleDelta = Math.abs(middleAngle - Math.atan2(y2 - y1, x2 - x1));
        secondAngleDelta = Math.abs(Math.atan2(y4 - y3, x4 - x3) - middleAngle);
        if (firstAngleDelta >= pi) {
          firstAngleDelta = 2 * pi - firstAngleDelta;
        }
        if (secondAngleDelta >= pi) {
          secondAngleDelta = 2 * pi - secondAngleDelta;
        }
        if (firstAngleDelta + secondAngleDelta < angleTolerance) {
          points.push(x1234, y1234);
          return;
        }
        if (cuspLimit !== 0) {
          if (firstAngleDelta > cuspLimit) {
            points.push(x2, y2);
            return;
          }
          if (secondAngleDelta > cuspLimit) {
            points.push(x3, y3);
            return;
          }
        }
      }
    } else if (startCross > fltEpsilon) {
      if (startCross * startCross <= distanceTolerance * (deltaX * deltaX + deltaY * deltaY)) {
        if (angleTolerance < curveAngleToleranceEpsilon) {
          points.push(x1234, y1234);
          return;
        }
        firstAngleDelta = Math.abs(Math.atan2(y3 - y2, x3 - x2) - Math.atan2(y2 - y1, x2 - x1));
        if (firstAngleDelta >= pi) {
          firstAngleDelta = 2 * pi - firstAngleDelta;
        }
        if (firstAngleDelta < angleTolerance) {
          points.push(x2, y2);
          points.push(x3, y3);
          return;
        }
        if (cuspLimit !== 0 && firstAngleDelta > cuspLimit) {
          points.push(x2, y2);
          return;
        }
      }
    } else if (endCross > fltEpsilon) {
      if (endCross * endCross <= distanceTolerance * (deltaX * deltaX + deltaY * deltaY)) {
        if (angleTolerance < curveAngleToleranceEpsilon) {
          points.push(x1234, y1234);
          return;
        }
        firstAngleDelta = Math.abs(Math.atan2(y4 - y3, x4 - x3) - Math.atan2(y3 - y2, x3 - x2));
        if (firstAngleDelta >= pi) {
          firstAngleDelta = 2 * pi - firstAngleDelta;
        }
        if (firstAngleDelta < angleTolerance) {
          points.push(x2, y2);
          points.push(x3, y3);
          return;
        }
        if (cuspLimit !== 0 && firstAngleDelta > cuspLimit) {
          points.push(x3, y3);
          return;
        }
      }
    } else if (
      ((deltaX = x1234 - (x1 + x4) / 2),
      (deltaY = y1234 - (y1 + y4) / 2),
      deltaX * deltaX + deltaY * deltaY <= distanceTolerance)
    ) {
      points.push(x1234, y1234);
      return;
    }
  }
  recursive(x1, y1, x12, y12, x123, y123, x1234, y1234, points, distanceTolerance, level + 1);
  recursive(x1234, y1234, x234, y234, x34, y34, x4, y4, points, distanceTolerance, level + 1);
}
var RECURSION_LIMIT;
var fltEpsilon;
var PATH_DISTANCE_EPSILON;
var curveAngleToleranceEpsilon;
var angleTolerance;
var cuspLimit;
var initBuildAdaptiveBezier = __esm(() => {
  "use strict";

  initGraphicsContextSystem();
  RECURSION_LIMIT = 8;
  fltEpsilon = 11920929e-14;
  PATH_DISTANCE_EPSILON = 1;
  curveAngleToleranceEpsilon = 0.01;
  angleTolerance = 0;
  cuspLimit = 0;
  __name(buildAdaptiveBezier, "buildAdaptiveBezier");
  __name(begin, "begin");
  __name(recursive, "recursive");
});
