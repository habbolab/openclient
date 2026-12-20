function roundedShapeArc(path, points, defaultRadius) {
  let vecFrom = __name((from, to) => {
    let deltaX = to.x - from.x;
    let deltaY = to.y - from.y;
    let length = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    let unitX = deltaX / length;
    let unitY = deltaY / length;
    return { len: length, nx: unitX, ny: unitY };
  }, "vecFrom");
  let sharpCorner = __name((cornerIndex, corner) => {
    if (cornerIndex === 0) {
      path.moveTo(corner.x, corner.y);
    } else {
      path.lineTo(corner.x, corner.y);
    }
  }, "sharpCorner");
  let previousPoint = points[points.length - 1];
  for (let pointIndex = 0; pointIndex < points.length; pointIndex++) {
    let point = points[pointIndex % points.length];
    let radius = point.radius ?? defaultRadius;
    if (radius <= 0) {
      sharpCorner(pointIndex, point);
      previousPoint = point;
      continue;
    }
    let nextPoint = points[(pointIndex + 1) % points.length];
    let toPrevious = vecFrom(point, previousPoint);
    let toNext = vecFrom(point, nextPoint);
    if (toPrevious.len < 1e-4 || toNext.len < 1e-4) {
      sharpCorner(pointIndex, point);
      previousPoint = point;
      continue;
    }
    let angle = Math.asin(toPrevious.nx * toNext.ny - toPrevious.ny * toNext.nx);
    let direction = 1;
    let counterClockwise = false;
    if (toPrevious.nx * toNext.nx - toPrevious.ny * -toNext.ny < 0) {
      if (angle < 0) {
        angle = Math.PI + angle;
      } else {
        angle = Math.PI - angle;
        direction = -1;
        counterClockwise = true;
      }
    } else {
      if (angle > 0) {
        direction = -1;
        counterClockwise = true;
      }
    }
    let halfAngle = angle / 2;
    let arcRadius;
    let tangentLength = Math.abs((Math.cos(halfAngle) * radius) / Math.sin(halfAngle));
    if (tangentLength > Math.min(toPrevious.len / 2, toNext.len / 2)) {
      tangentLength = Math.min(toPrevious.len / 2, toNext.len / 2);
      arcRadius = Math.abs((tangentLength * Math.sin(halfAngle)) / Math.cos(halfAngle));
    } else {
      arcRadius = radius;
    }
    let centerX = point.x + toNext.nx * tangentLength + -toNext.ny * arcRadius * direction;
    let centerY = point.y + toNext.ny * tangentLength + toNext.nx * arcRadius * direction;
    let startAngle = Math.atan2(toPrevious.ny, toPrevious.nx) + (Math.PI / 2) * direction;
    let endAngle = Math.atan2(toNext.ny, toNext.nx) - (Math.PI / 2) * direction;
    if (pointIndex === 0) {
      path.moveTo(centerX + Math.cos(startAngle) * arcRadius, centerY + Math.sin(startAngle) * arcRadius);
    }
    path.arc(centerX, centerY, arcRadius, startAngle, endAngle, counterClockwise);
    previousPoint = point;
  }
}
function roundedShapeQuadraticCurve(path, points, defaultRadius, smoothing) {
  let distance = __name(
    (pointA, pointB) => Math.sqrt((pointA.x - pointB.x) ** 2 + (pointA.y - pointB.y) ** 2),
    "distance",
  );
  let pointLerp = __name(
    (from, to, amount) => ({ x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount }),
    "pointLerp",
  );
  let length = points.length;
  for (let index = 0; index < length; index++) {
    let corner = points[(index + 1) % length];
    let radius = corner.radius ?? defaultRadius;
    if (radius <= 0) {
      if (index === 0) {
        path.moveTo(corner.x, corner.y);
      } else {
        path.lineTo(corner.x, corner.y);
      }
      continue;
    }
    let previous = points[index];
    let next = points[(index + 2) % length];
    let previousDistance = distance(previous, corner);
    let startPoint;
    if (previousDistance < 1e-4) startPoint = corner;
    else {
      let startOffset = Math.min(previousDistance / 2, radius);
      startPoint = pointLerp(corner, previous, startOffset / previousDistance);
    }
    let nextDistance = distance(next, corner);
    let endPoint;
    if (nextDistance < 1e-4) endPoint = corner;
    else {
      let endOffset = Math.min(nextDistance / 2, radius);
      endPoint = pointLerp(corner, next, endOffset / nextDistance);
    }
    if (index === 0) {
      path.moveTo(startPoint.x, startPoint.y);
    } else {
      path.lineTo(startPoint.x, startPoint.y);
    }
    path.quadraticCurveTo(corner.x, corner.y, endPoint.x, endPoint.y, smoothing);
  }
}
var initRoundedShapeArc = __esm(() => {
  "use strict";

  __name(roundedShapeArc, "roundedShapeArc");
  __name(roundedShapeQuadraticCurve, "roundedShapeQuadraticCurve");
});
