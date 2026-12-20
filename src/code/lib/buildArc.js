function buildArc(points, centerX, centerY, radius, startAngle, endAngle, counterClockwise, segments) {
  let angleSpan = Math.abs(startAngle - endAngle);
  if ((!counterClockwise && startAngle > endAngle) || (counterClockwise && endAngle > startAngle)) {
    angleSpan = 2 * Math.PI - angleSpan;
  }
  if (!segments) {
    segments = Math.max(6, Math.floor(6 * Math.pow(radius, 1 / 3) * (angleSpan / Math.PI)));
  }
  segments = Math.max(segments, 3);
  let angleStep = angleSpan / segments;
  let angle = startAngle;
  angleStep *= counterClockwise ? -1 : 1;
  for (let step = 0; step < segments + 1; step++) {
    let cosine = Math.cos(angle);
    let sine = Math.sin(angle);
    let pointX = centerX + cosine * radius;
    let pointY = centerY + sine * radius;
    points.push(pointX, pointY);
    angle += angleStep;
  }
}
var initBuildArc = __esm(() => {
  "use strict";

  __name(buildArc, "buildArc");
});
