function buildArcTo(points, x1, y1, x2, y2, radius) {
  let lastX = points[points.length - 2];
  let dy0 = points[points.length - 1] - y1;
  let dx0 = lastX - x1;
  let dy1 = y2 - y1;
  let dx1 = x2 - x1;
  let crossMagnitude = Math.abs(dy0 * dx1 - dx0 * dy1);
  if (crossMagnitude < 1e-8 || radius === 0) {
    if (points[points.length - 2] !== x1 || points[points.length - 1] !== y1) {
      points.push(x1, y1);
    }
    return;
  }
  let lengthSquared0 = dy0 * dy0 + dx0 * dx0;
  let lengthSquared1 = dy1 * dy1 + dx1 * dx1;
  let dot = dy0 * dy1 + dx0 * dx1;
  let scale0 = (radius * Math.sqrt(lengthSquared0)) / crossMagnitude;
  let scale1 = (radius * Math.sqrt(lengthSquared1)) / crossMagnitude;
  let projection0 = (scale0 * dot) / lengthSquared0;
  let projection1 = (scale1 * dot) / lengthSquared1;
  let centerOffsetX = scale0 * dx1 + scale1 * dx0;
  let centerOffsetY = scale0 * dy1 + scale1 * dy0;
  let tangentX0 = dx0 * (scale1 + projection0);
  let tangentY0 = dy0 * (scale1 + projection0);
  let tangentX1 = dx1 * (scale0 + projection1);
  let tangentY1 = dy1 * (scale0 + projection1);
  let startAngle = Math.atan2(tangentY0 - centerOffsetY, tangentX0 - centerOffsetX);
  let endAngle = Math.atan2(tangentY1 - centerOffsetY, tangentX1 - centerOffsetX);
  buildArc(points, centerOffsetX + x1, centerOffsetY + y1, radius, startAngle, endAngle, dx0 * dy1 > dx1 * dy0);
}
var initBuildArcTo = __esm(() => {
  "use strict";

  initBuildArc();
  __name(buildArcTo, "buildArcTo");
});
