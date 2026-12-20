function square(x, y, normalX, normalY, innerWeight, outerWeight, clockwise, vertices) {
  let innerX = x - normalX * innerWeight;
  let innerY = y - normalY * innerWeight;
  let outerX = x + normalX * outerWeight;
  let outerY = y + normalY * outerWeight;
  let offsetX;
  let offsetY;
  if (clockwise) {
    offsetX = normalY;
    offsetY = -normalX;
  } else {
    offsetX = -normalY;
    offsetY = normalX;
  }
  let cornerInnerX = innerX + offsetX;
  let cornerInnerY = innerY + offsetY;
  let cornerOuterX = outerX + offsetX;
  let cornerOuterY = outerY + offsetY;
  vertices.push(cornerInnerX, cornerInnerY);
  vertices.push(cornerOuterX, cornerOuterY);
  return 2;
}
function round(centerX, centerY, startX, startY, endX, endY, vertices, clockwise) {
  let startDeltaX = startX - centerX;
  let startDeltaY = startY - centerY;
  let startAngle = Math.atan2(startDeltaX, startDeltaY);
  let endAngle = Math.atan2(endX - centerX, endY - centerY);
  if (clockwise && startAngle < endAngle) {
    startAngle += Math.PI * 2;
  } else {
    if (!clockwise && startAngle > endAngle) {
      endAngle += Math.PI * 2;
    }
  }
  let angle = startAngle;
  let angleDelta = endAngle - startAngle;
  let angleDeltaAbs = Math.abs(angleDelta);
  let radius = Math.sqrt(startDeltaX * startDeltaX + startDeltaY * startDeltaY);
  let segmentCount = (((15 * angleDeltaAbs * Math.sqrt(radius)) / Math.PI) >> 0) + 1;
  let angleStep = angleDelta / segmentCount;
  angle += angleStep;
  if (clockwise) {
    vertices.push(centerX, centerY);
    vertices.push(startX, startY);
    for (
      let segmentIndex = 1, segmentAngle = angle;
      segmentIndex < segmentCount;
      segmentIndex++, segmentAngle += angleStep
    ) {
      vertices.push(centerX, centerY);
      vertices.push(centerX + Math.sin(segmentAngle) * radius, centerY + Math.cos(segmentAngle) * radius);
    }
    vertices.push(centerX, centerY);
    vertices.push(endX, endY);
  } else {
    vertices.push(startX, startY);
    vertices.push(centerX, centerY);
    for (
      let segmentIndex = 1, segmentAngle = angle;
      segmentIndex < segmentCount;
      segmentIndex++, segmentAngle += angleStep
    ) {
      vertices.push(centerX + Math.sin(segmentAngle) * radius, centerY + Math.cos(segmentAngle) * radius);
      vertices.push(centerX, centerY);
    }
    vertices.push(endX, endY);
    vertices.push(centerX, centerY);
  }
  return segmentCount * 2;
}
function buildLine(points, lineStyle, flipAlignment, closed, vertices, indices) {
  let epsilon = 1e-4;
  if (points.length === 0) return;
  let strokeStyle = lineStyle;
  let alignment = strokeStyle.alignment;
  if (lineStyle.alignment !== 0.5) {
    let orientation = getOrientationOfPoints(points);
    if (flipAlignment) {
      orientation *= -1;
    }
    alignment = (alignment - 0.5) * orientation + 0.5;
  }
  let point = new Point(points[0], points[1]);
  let point2 = new Point(points[points.length - 2], points[points.length - 1]);
  let isClosed = closed;
  let startEqualsEnd = Math.abs(point.x - point2.x) < epsilon && Math.abs(point.y - point2.y) < epsilon;
  if (isClosed) {
    points = points.slice();
    if (startEqualsEnd) {
      points.pop();
      points.pop();
      point2.set(points[points.length - 2], points[points.length - 1]);
    }
    let midX = (point.x + point2.x) * 0.5;
    let midY = (point2.y + point.y) * 0.5;
    points.unshift(midX, midY);
    points.push(midX, midY);
  }
  let vertexBuffer = vertices;
  let pointCount = points.length / 2;
  let vertexCount = points.length;
  let vertexStart = vertexBuffer.length / 2;
  let halfWidth = strokeStyle.width / 2;
  let halfWidthSquared = halfWidth * halfWidth;
  let miterLimitSquared = strokeStyle.miterLimit * strokeStyle.miterLimit;
  let prevX = points[0];
  let prevY = points[1];
  let currentX = points[2];
  let currentY = points[3];
  let nextX = 0;
  let nextY = 0;
  let normalX = -(prevY - currentY);
  let normalY = prevX - currentX;
  let nextNormalX = 0;
  let nextNormalY = 0;
  let normalLength = Math.sqrt(normalX * normalX + normalY * normalY);
  normalX /= normalLength;
  normalY /= normalLength;
  normalX *= halfWidth;
  normalY *= halfWidth;
  let lineAlignment = alignment;
  let innerWeight = (1 - lineAlignment) * 2;
  let outerWeight = lineAlignment * 2;
  if (!isClosed) {
    if (strokeStyle.cap === "round") {
      vertexCount +=
        round(
          prevX - normalX * (innerWeight - outerWeight) * 0.5,
          prevY - normalY * (innerWeight - outerWeight) * 0.5,
          prevX - normalX * innerWeight,
          prevY - normalY * innerWeight,
          prevX + normalX * outerWeight,
          prevY + normalY * outerWeight,
          vertexBuffer,
          true,
        ) + 2;
    } else {
      if (strokeStyle.cap === "square") {
        vertexCount += square(prevX, prevY, normalX, normalY, innerWeight, outerWeight, true, vertexBuffer);
      }
    }
  }
  vertexBuffer.push(prevX - normalX * innerWeight, prevY - normalY * innerWeight);
  vertexBuffer.push(prevX + normalX * outerWeight, prevY + normalY * outerWeight);
  for (let pointIndex = 1; pointIndex < pointCount - 1; ++pointIndex) {
    prevX = points[(pointIndex - 1) * 2];
    prevY = points[(pointIndex - 1) * 2 + 1];
    currentX = points[pointIndex * 2];
    currentY = points[pointIndex * 2 + 1];
    nextX = points[(pointIndex + 1) * 2];
    nextY = points[(pointIndex + 1) * 2 + 1];
    normalX = -(prevY - currentY);
    normalY = prevX - currentX;
    normalLength = Math.sqrt(normalX * normalX + normalY * normalY);
    normalX /= normalLength;
    normalY /= normalLength;
    normalX *= halfWidth;
    normalY *= halfWidth;
    nextNormalX = -(currentY - nextY);
    nextNormalY = currentX - nextX;
    normalLength = Math.sqrt(nextNormalX * nextNormalX + nextNormalY * nextNormalY);
    nextNormalX /= normalLength;
    nextNormalY /= normalLength;
    nextNormalX *= halfWidth;
    nextNormalY *= halfWidth;
    let dx1 = currentX - prevX;
    let dy1 = prevY - currentY;
    let dx2 = currentX - nextX;
    let dy2 = nextY - currentY;
    let dot = dx1 * dx2 + dy1 * dy2;
    let cross = dy1 * dx2 - dy2 * dx1;
    let clockwise = cross < 0;
    if (Math.abs(cross) < 0.001 * Math.abs(dot)) {
      vertexBuffer.push(currentX - normalX * innerWeight, currentY - normalY * innerWeight);
      vertexBuffer.push(currentX + normalX * outerWeight, currentY + normalY * outerWeight);
      if (dot >= 0) {
        if (strokeStyle.join === "round") {
          vertexCount +=
            round(
              currentX,
              currentY,
              currentX - normalX * innerWeight,
              currentY - normalY * innerWeight,
              currentX - nextNormalX * innerWeight,
              currentY - nextNormalY * innerWeight,
              vertexBuffer,
              false,
            ) + 4;
        } else {
          vertexCount += 2;
        }
        vertexBuffer.push(currentX - nextNormalX * outerWeight, currentY - nextNormalY * outerWeight);
        vertexBuffer.push(currentX + nextNormalX * innerWeight, currentY + nextNormalY * innerWeight);
      }
      continue;
    }
    let miterCross1 = (-normalX + prevX) * (-normalY + currentY) - (-normalX + currentX) * (-normalY + prevY);
    let miterCross2 =
      (-nextNormalX + nextX) * (-nextNormalY + currentY) - (-nextNormalX + currentX) * (-nextNormalY + nextY);
    let intersectX = (dx1 * miterCross2 - dx2 * miterCross1) / cross;
    let intersectY = (dy2 * miterCross1 - dy1 * miterCross2) / cross;
    let intersectDistanceSquared =
      (intersectX - currentX) * (intersectX - currentX) + (intersectY - currentY) * (intersectY - currentY);
    let innerMiterX = currentX + (intersectX - currentX) * innerWeight;
    let innerMiterY = currentY + (intersectY - currentY) * innerWeight;
    let outerMiterX = currentX - (intersectX - currentX) * outerWeight;
    let outerMiterY = currentY - (intersectY - currentY) * outerWeight;
    let minSegmentLengthSquared = Math.min(dx1 * dx1 + dy1 * dy1, dx2 * dx2 + dy2 * dy2);
    let insideWeight = clockwise ? innerWeight : outerWeight;
    let insideLimit = minSegmentLengthSquared + insideWeight * insideWeight * halfWidthSquared;
    if (intersectDistanceSquared <= insideLimit) {
      if (strokeStyle.join === "bevel" || intersectDistanceSquared / halfWidthSquared > miterLimitSquared) {
        if (clockwise) {
          vertexBuffer.push(innerMiterX, innerMiterY);
          vertexBuffer.push(currentX + normalX * outerWeight, currentY + normalY * outerWeight);
          vertexBuffer.push(innerMiterX, innerMiterY);
          vertexBuffer.push(currentX + nextNormalX * outerWeight, currentY + nextNormalY * outerWeight);
        } else {
          vertexBuffer.push(currentX - normalX * innerWeight, currentY - normalY * innerWeight);
          vertexBuffer.push(outerMiterX, outerMiterY);
          vertexBuffer.push(currentX - nextNormalX * innerWeight, currentY - nextNormalY * innerWeight);
          vertexBuffer.push(outerMiterX, outerMiterY);
        }
        vertexCount += 2;
      } else {
        if (strokeStyle.join === "round") {
          if (clockwise) {
            vertexBuffer.push(innerMiterX, innerMiterY);
            vertexBuffer.push(currentX + normalX * outerWeight, currentY + normalY * outerWeight);
            vertexCount +=
              round(
                currentX,
                currentY,
                currentX + normalX * outerWeight,
                currentY + normalY * outerWeight,
                currentX + nextNormalX * outerWeight,
                currentY + nextNormalY * outerWeight,
                vertexBuffer,
                true,
              ) + 4;
            vertexBuffer.push(innerMiterX, innerMiterY);
            vertexBuffer.push(currentX + nextNormalX * outerWeight, currentY + nextNormalY * outerWeight);
          } else {
            vertexBuffer.push(currentX - normalX * innerWeight, currentY - normalY * innerWeight);
            vertexBuffer.push(outerMiterX, outerMiterY);
            vertexCount +=
              round(
                currentX,
                currentY,
                currentX - normalX * innerWeight,
                currentY - normalY * innerWeight,
                currentX - nextNormalX * innerWeight,
                currentY - nextNormalY * innerWeight,
                vertexBuffer,
                false,
              ) + 4;
            vertexBuffer.push(currentX - nextNormalX * innerWeight, currentY - nextNormalY * innerWeight);
            vertexBuffer.push(outerMiterX, outerMiterY);
          }
        } else {
          vertexBuffer.push(innerMiterX, innerMiterY);
          vertexBuffer.push(outerMiterX, outerMiterY);
        }
      }
    } else {
      vertexBuffer.push(currentX - normalX * innerWeight, currentY - normalY * innerWeight);
      vertexBuffer.push(currentX + normalX * outerWeight, currentY + normalY * outerWeight);
      if (strokeStyle.join === "round") {
        if (clockwise) {
          vertexCount +=
            round(
              currentX,
              currentY,
              currentX + normalX * outerWeight,
              currentY + normalY * outerWeight,
              currentX + nextNormalX * outerWeight,
              currentY + nextNormalY * outerWeight,
              vertexBuffer,
              true,
            ) + 2;
        } else {
          vertexCount +=
            round(
              currentX,
              currentY,
              currentX - normalX * innerWeight,
              currentY - normalY * innerWeight,
              currentX - nextNormalX * innerWeight,
              currentY - nextNormalY * innerWeight,
              vertexBuffer,
              false,
            ) + 2;
        }
      } else {
        if (strokeStyle.join === "miter" && intersectDistanceSquared / halfWidthSquared <= miterLimitSquared) {
          if (clockwise) {
            vertexBuffer.push(outerMiterX, outerMiterY);
            vertexBuffer.push(outerMiterX, outerMiterY);
          } else {
            vertexBuffer.push(innerMiterX, innerMiterY);
            vertexBuffer.push(innerMiterX, innerMiterY);
          }
          vertexCount += 2;
        }
      }
      vertexBuffer.push(currentX - nextNormalX * innerWeight, currentY - nextNormalY * innerWeight);
      vertexBuffer.push(currentX + nextNormalX * outerWeight, currentY + nextNormalY * outerWeight);
      vertexCount += 2;
    }
  }
  prevX = points[(pointCount - 2) * 2];
  prevY = points[(pointCount - 2) * 2 + 1];
  currentX = points[(pointCount - 1) * 2];
  currentY = points[(pointCount - 1) * 2 + 1];
  normalX = -(prevY - currentY);
  normalY = prevX - currentX;
  normalLength = Math.sqrt(normalX * normalX + normalY * normalY);
  normalX /= normalLength;
  normalY /= normalLength;
  normalX *= halfWidth;
  normalY *= halfWidth;
  vertexBuffer.push(currentX - normalX * innerWeight, currentY - normalY * innerWeight);
  vertexBuffer.push(currentX + normalX * outerWeight, currentY + normalY * outerWeight);
  if (!isClosed) {
    if (strokeStyle.cap === "round") {
      vertexCount +=
        round(
          currentX - normalX * (innerWeight - outerWeight) * 0.5,
          currentY - normalY * (innerWeight - outerWeight) * 0.5,
          currentX - normalX * innerWeight,
          currentY - normalY * innerWeight,
          currentX + normalX * outerWeight,
          currentY + normalY * outerWeight,
          vertexBuffer,
          false,
        ) + 2;
    } else {
      if (strokeStyle.cap === "square") {
        vertexCount += square(currentX, currentY, normalX, normalY, innerWeight, outerWeight, false, vertexBuffer);
      }
    }
  }
  let minArea = 1e-4 * 1e-4;
  for (let i = vertexStart; i < vertexCount + vertexStart - 2; ++i) {
    prevX = vertexBuffer[i * 2];
    prevY = vertexBuffer[i * 2 + 1];
    currentX = vertexBuffer[(i + 1) * 2];
    currentY = vertexBuffer[(i + 1) * 2 + 1];
    nextX = vertexBuffer[(i + 2) * 2];
    nextY = vertexBuffer[(i + 2) * 2 + 1];
    !(Math.abs(prevX * (currentY - nextY) + currentX * (nextY - prevY) + nextX * (prevY - currentY)) < minArea) &&
      indices.push(i, i + 1, i + 2);
  }
}
var initBuildLine = __esm(() => {
  "use strict";

  initGetOrientationOfPoints();
  initPoint();
  __name(square, "square");
  __name(round, "round");
  __name(buildLine, "buildLine");
});
