function approxUnitArc(startAngle, sweepAngle) {
  let baseHandle = sweepAngle === -1.5707963267948966 ? -0.551915024494 : 1.3333333333333333 * Math.tan(sweepAngle / 4);
  let handle = sweepAngle === 1.5707963267948966 ? 0.551915024494 : baseHandle;
  let cosStart = Math.cos(startAngle);
  let sinStart = Math.sin(startAngle);
  let cosEnd = Math.cos(startAngle + sweepAngle);
  let sinEnd = Math.sin(startAngle + sweepAngle);
  return [
    { x: cosStart - sinStart * handle, y: sinStart + cosStart * handle },
    { x: cosEnd + sinEnd * handle, y: sinEnd - cosEnd * handle },
    { x: cosEnd, y: sinEnd },
  ];
}
function buildArcToSvg(
  points,
  fromX,
  fromY,
  toX,
  toY,
  radiusX,
  radiusY,
  rotation = 0,
  largeArcFlag = 0,
  sweepFlag = 0,
) {
  if (radiusX === 0 || radiusY === 0) return;
  let sinRotation = Math.sin((rotation * TAU) / 360);
  let cosRotation = Math.cos((rotation * TAU) / 360);
  let halfDiffX = (cosRotation * (fromX - toX)) / 2 + (sinRotation * (fromY - toY)) / 2;
  let halfDiffY = (-sinRotation * (fromX - toX)) / 2 + (cosRotation * (fromY - toY)) / 2;
  if (halfDiffX === 0 && halfDiffY === 0) return;
  radiusX = Math.abs(radiusX);
  radiusY = Math.abs(radiusY);
  let radiiScale = Math.pow(halfDiffX, 2) / Math.pow(radiusX, 2) + Math.pow(halfDiffY, 2) / Math.pow(radiusY, 2);
  if (radiiScale > 1) {
    radiusX *= Math.sqrt(radiiScale);
    radiusY *= Math.sqrt(radiiScale);
  }
  getArcCenter(
    fromX,
    fromY,
    toX,
    toY,
    radiusX,
    radiusY,
    largeArcFlag,
    sweepFlag,
    sinRotation,
    cosRotation,
    halfDiffX,
    halfDiffY,
    arcCenterOut,
  );
  let { ang1: startAngle, ang2: sweepAngle } = arcCenterOut;
  let { centerX, centerY } = arcCenterOut;
  let segmentRatio = Math.abs(sweepAngle) / (TAU / 4);
  if (Math.abs(1 - segmentRatio) < 1e-7) {
    segmentRatio = 1;
  }
  let segmentCount = Math.max(Math.ceil(segmentRatio), 1);
  sweepAngle /= segmentCount;
  let currentX = points[points.length - 2];
  let currentY = points[points.length - 1];
  let scratchPoint = { x: 0, y: 0 };
  for (let segmentIndex = 0; segmentIndex < segmentCount; segmentIndex++) {
    let unitArc = approxUnitArc(startAngle, sweepAngle);
    let { x: controlX1, y: controlY1 } = mapToEllipse(
      unitArc[0],
      radiusX,
      radiusY,
      cosRotation,
      sinRotation,
      centerX,
      centerY,
      scratchPoint,
    );
    let { x: controlX2, y: controlY2 } = mapToEllipse(
      unitArc[1],
      radiusX,
      radiusY,
      cosRotation,
      sinRotation,
      centerX,
      centerY,
      scratchPoint,
    );
    let { x: endX, y: endY } = mapToEllipse(
      unitArc[2],
      radiusX,
      radiusY,
      cosRotation,
      sinRotation,
      centerX,
      centerY,
      scratchPoint,
    );
    buildAdaptiveBezier(points, currentX, currentY, controlX1, controlY1, controlX2, controlY2, endX, endY);
    currentX = endX;
    currentY = endY;
    startAngle += sweepAngle;
  }
}
var TAU;
var arcCenterOut;
var mapToEllipse;
var vectorAngle;
var getArcCenter;
var initBuildArcToSvg = __esm(() => {
  "use strict";

  initBuildAdaptiveBezier();
  TAU = Math.PI * 2;
  arcCenterOut = { centerX: 0, centerY: 0, ang1: 0, ang2: 0 };
  mapToEllipse = __name(({ x: unitX, y: unitY }, radiusX, radiusY, cosRotation, sinRotation, centerX, centerY, out) => {
    unitX *= radiusX;
    unitY *= radiusY;
    let rotatedX = cosRotation * unitX - sinRotation * unitY;
    let rotatedY = sinRotation * unitX + cosRotation * unitY;
    out.x = rotatedX + centerX;
    out.y = rotatedY + centerY;
    return out;
  }, "mapToEllipse");
  __name(approxUnitArc, "approxUnitArc");
  vectorAngle = __name((ux, uy, vx, vy) => {
    let sign = ux * vy - uy * vx < 0 ? -1 : 1;
    let cosine = ux * vx + uy * vy;
    if (cosine > 1) {
      cosine = 1;
    }
    if (cosine < -1) {
      cosine = -1;
    }
    return sign * Math.acos(cosine);
  }, "vectorAngle");
  getArcCenter = __name(
    (
      fromX,
      fromY,
      toX,
      toY,
      radiusX,
      radiusY,
      largeArcFlag,
      sweepFlag,
      sinRotation,
      cosRotation,
      halfDiffX,
      halfDiffY,
      result,
    ) => {
      let radiusXSquared = Math.pow(radiusX, 2);
      let radiusYSquared = Math.pow(radiusY, 2);
      let halfDiffXSquared = Math.pow(halfDiffX, 2);
      let halfDiffYSquared = Math.pow(halfDiffY, 2);
      let coefficient =
        radiusXSquared * radiusYSquared - radiusXSquared * halfDiffYSquared - radiusYSquared * halfDiffXSquared;
      if (coefficient < 0) {
        coefficient = 0;
      }
      coefficient /= radiusXSquared * halfDiffYSquared + radiusYSquared * halfDiffXSquared;
      coefficient = Math.sqrt(coefficient) * (largeArcFlag === sweepFlag ? -1 : 1);
      let centerPrimeX = ((coefficient * radiusX) / radiusY) * halfDiffY;
      let centerPrimeY = ((coefficient * -radiusY) / radiusX) * halfDiffX;
      let centerX = cosRotation * centerPrimeX - sinRotation * centerPrimeY + (fromX + toX) / 2;
      let centerY = sinRotation * centerPrimeX + cosRotation * centerPrimeY + (fromY + toY) / 2;
      let startVectorX = (halfDiffX - centerPrimeX) / radiusX;
      let startVectorY = (halfDiffY - centerPrimeY) / radiusY;
      let endVectorX = (-halfDiffX - centerPrimeX) / radiusX;
      let endVectorY = (-halfDiffY - centerPrimeY) / radiusY;
      let startAngle = vectorAngle(1, 0, startVectorX, startVectorY);
      let sweepAngle = vectorAngle(startVectorX, startVectorY, endVectorX, endVectorY);
      if (sweepFlag === 0 && sweepAngle > 0) {
        sweepAngle -= TAU;
      }
      if (sweepFlag === 1 && sweepAngle < 0) {
        sweepAngle += TAU;
      }
      result.centerX = centerX;
      result.centerY = centerY;
      result.ang1 = startAngle;
      result.ang2 = sweepAngle;
    },
    "getArcCenter",
  );
  __name(buildArcToSvg, "buildArcToSvg");
});
