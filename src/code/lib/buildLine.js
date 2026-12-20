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
    for (let I = 1, C = angle; I < segmentCount; I++, C += angleStep) {
      vertices.push(centerX, centerY);
      vertices.push(centerX + Math.sin(C) * radius, centerY + Math.cos(C) * radius);
    }
    vertices.push(centerX, centerY);
    vertices.push(endX, endY);
  } else {
    vertices.push(startX, startY);
    vertices.push(centerX, centerY);
    for (let I = 1, C = angle; I < segmentCount; I++, C += angleStep) {
      vertices.push(centerX + Math.sin(C) * radius, centerY + Math.cos(C) * radius);
      vertices.push(centerX, centerY);
    }
    vertices.push(endX, endY);
    vertices.push(centerX, centerY);
  }
  return segmentCount * 2;
}
function buildLine(i, lineStyle, flipAlignment, closed, vertices, indices) {
  let epsilon = 1e-4;
  if (i.length === 0) return;
  let strokeStyle = lineStyle;
  let alignment = strokeStyle.alignment;
  if (lineStyle.alignment !== 0.5) {
    let q = getOrientationOfPoints(i);
    if (flipAlignment) {
      q *= -1;
    }
    alignment = (alignment - 0.5) * q + 0.5;
  }
  let point = new Point(i[0], i[1]);
  let point2 = new Point(i[i.length - 2], i[i.length - 1]);
  let isClosed = closed;
  let startEqualsEnd = Math.abs(point.x - point2.x) < epsilon && Math.abs(point.y - point2.y) < epsilon;
  if (isClosed) {
    i = i.slice();
    if (startEqualsEnd) {
      i.pop();
      i.pop();
      point2.set(i[i.length - 2], i[i.length - 1]);
    }
    let q = (point.x + point2.x) * 0.5;
    let pe = (point2.y + point.y) * 0.5;
    i.unshift(q, pe);
    i.push(q, pe);
  }
  let vertexBuffer = vertices;
  let pointCount = i.length / 2;
  let vertexCount = i.length;
  let vertexStart = vertexBuffer.length / 2;
  let halfWidth = strokeStyle.width / 2;
  let halfWidthSquared = halfWidth * halfWidth;
  let miterLimitSquared = strokeStyle.miterLimit * strokeStyle.miterLimit;
  let x0 = i[0];
  let y0 = i[1];
  let x1 = i[2];
  let y1 = i[3];
  let x2 = 0;
  let y2 = 0;
  let normalX = -(y0 - y1);
  let normalY = x0 - x1;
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
          x0 - normalX * (innerWeight - outerWeight) * 0.5,
          y0 - normalY * (innerWeight - outerWeight) * 0.5,
          x0 - normalX * innerWeight,
          y0 - normalY * innerWeight,
          x0 + normalX * outerWeight,
          y0 + normalY * outerWeight,
          vertexBuffer,
          true,
        ) + 2;
    } else {
      if (strokeStyle.cap === "square") {
        vertexCount += square(x0, y0, normalX, normalY, innerWeight, outerWeight, true, vertexBuffer);
      }
    }
  }
  vertexBuffer.push(x0 - normalX * innerWeight, y0 - normalY * innerWeight);
  vertexBuffer.push(x0 + normalX * outerWeight, y0 + normalY * outerWeight);
  for (let q = 1; q < pointCount - 1; ++q) {
    x0 = i[(q - 1) * 2];
    y0 = i[(q - 1) * 2 + 1];
    x1 = i[q * 2];
    y1 = i[q * 2 + 1];
    x2 = i[(q + 1) * 2];
    y2 = i[(q + 1) * 2 + 1];
    normalX = -(y0 - y1);
    normalY = x0 - x1;
    normalLength = Math.sqrt(normalX * normalX + normalY * normalY);
    normalX /= normalLength;
    normalY /= normalLength;
    normalX *= halfWidth;
    normalY *= halfWidth;
    nextNormalX = -(y1 - y2);
    nextNormalY = x1 - x2;
    normalLength = Math.sqrt(nextNormalX * nextNormalX + nextNormalY * nextNormalY);
    nextNormalX /= normalLength;
    nextNormalY /= normalLength;
    nextNormalX *= halfWidth;
    nextNormalY *= halfWidth;
    let pe = x1 - x0;
    let dy1 = y0 - y1;
    let dx2 = x1 - x2;
    let dy2 = y2 - y1;
    let dot = pe * dx2 + dy1 * dy2;
    let cross = dy1 * dx2 - dy2 * pe;
    let clockwise = cross < 0;
    if (Math.abs(cross) < 0.001 * Math.abs(dot)) {
      vertexBuffer.push(x1 - normalX * innerWeight, y1 - normalY * innerWeight);
      vertexBuffer.push(x1 + normalX * outerWeight, y1 + normalY * outerWeight);
      if (dot >= 0) {
        if (strokeStyle.join === "round") {
          vertexCount +=
            round(
              x1,
              y1,
              x1 - normalX * innerWeight,
              y1 - normalY * innerWeight,
              x1 - nextNormalX * innerWeight,
              y1 - nextNormalY * innerWeight,
              vertexBuffer,
              false,
            ) + 4;
        } else {
          vertexCount += 2;
        }
        vertexBuffer.push(x1 - nextNormalX * outerWeight, y1 - nextNormalY * outerWeight);
        vertexBuffer.push(x1 + nextNormalX * innerWeight, y1 + nextNormalY * innerWeight);
      }
      continue;
    }
    let miterCross1 = (-normalX + x0) * (-normalY + y1) - (-normalX + x1) * (-normalY + y0);
    let miterCross2 = (-nextNormalX + x2) * (-nextNormalY + y1) - (-nextNormalX + x1) * (-nextNormalY + y2);
    let intersectX = (pe * miterCross2 - dx2 * miterCross1) / cross;
    let intersectY = (dy2 * miterCross1 - dy1 * miterCross2) / cross;
    let intersectDistanceSquared = (intersectX - x1) * (intersectX - x1) + (intersectY - y1) * (intersectY - y1);
    let innerMiterX = x1 + (intersectX - x1) * innerWeight;
    let innerMiterY = y1 + (intersectY - y1) * innerWeight;
    let outerMiterX = x1 - (intersectX - x1) * outerWeight;
    let outerMiterY = y1 - (intersectY - y1) * outerWeight;
    let minSegmentLengthSquared = Math.min(pe * pe + dy1 * dy1, dx2 * dx2 + dy2 * dy2);
    let insideWeight = clockwise ? innerWeight : outerWeight;
    let insideLimit = minSegmentLengthSquared + insideWeight * insideWeight * halfWidthSquared;
    if (intersectDistanceSquared <= insideLimit) {
      if (strokeStyle.join === "bevel" || intersectDistanceSquared / halfWidthSquared > miterLimitSquared) {
        if (clockwise) {
          vertexBuffer.push(innerMiterX, innerMiterY);
          vertexBuffer.push(x1 + normalX * outerWeight, y1 + normalY * outerWeight);
          vertexBuffer.push(innerMiterX, innerMiterY);
          vertexBuffer.push(x1 + nextNormalX * outerWeight, y1 + nextNormalY * outerWeight);
        } else {
          vertexBuffer.push(x1 - normalX * innerWeight, y1 - normalY * innerWeight);
          vertexBuffer.push(outerMiterX, outerMiterY);
          vertexBuffer.push(x1 - nextNormalX * innerWeight, y1 - nextNormalY * innerWeight);
          vertexBuffer.push(outerMiterX, outerMiterY);
        }
        vertexCount += 2;
      } else {
        if (strokeStyle.join === "round") {
          if (clockwise) {
            vertexBuffer.push(innerMiterX, innerMiterY);
            vertexBuffer.push(x1 + normalX * outerWeight, y1 + normalY * outerWeight);
            vertexCount +=
              round(
                x1,
                y1,
                x1 + normalX * outerWeight,
                y1 + normalY * outerWeight,
                x1 + nextNormalX * outerWeight,
                y1 + nextNormalY * outerWeight,
                vertexBuffer,
                true,
              ) + 4;
            vertexBuffer.push(innerMiterX, innerMiterY);
            vertexBuffer.push(x1 + nextNormalX * outerWeight, y1 + nextNormalY * outerWeight);
          } else {
            vertexBuffer.push(x1 - normalX * innerWeight, y1 - normalY * innerWeight);
            vertexBuffer.push(outerMiterX, outerMiterY);
            vertexCount +=
              round(
                x1,
                y1,
                x1 - normalX * innerWeight,
                y1 - normalY * innerWeight,
                x1 - nextNormalX * innerWeight,
                y1 - nextNormalY * innerWeight,
                vertexBuffer,
                false,
              ) + 4;
            vertexBuffer.push(x1 - nextNormalX * innerWeight, y1 - nextNormalY * innerWeight);
            vertexBuffer.push(outerMiterX, outerMiterY);
          }
        } else {
          vertexBuffer.push(innerMiterX, innerMiterY);
          vertexBuffer.push(outerMiterX, outerMiterY);
        }
      }
    } else {
      vertexBuffer.push(x1 - normalX * innerWeight, y1 - normalY * innerWeight);
      vertexBuffer.push(x1 + normalX * outerWeight, y1 + normalY * outerWeight);
      if (strokeStyle.join === "round") {
        if (clockwise) {
          vertexCount +=
            round(
              x1,
              y1,
              x1 + normalX * outerWeight,
              y1 + normalY * outerWeight,
              x1 + nextNormalX * outerWeight,
              y1 + nextNormalY * outerWeight,
              vertexBuffer,
              true,
            ) + 2;
        } else {
          vertexCount +=
            round(
              x1,
              y1,
              x1 - normalX * innerWeight,
              y1 - normalY * innerWeight,
              x1 - nextNormalX * innerWeight,
              y1 - nextNormalY * innerWeight,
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
      vertexBuffer.push(x1 - nextNormalX * innerWeight, y1 - nextNormalY * innerWeight);
      vertexBuffer.push(x1 + nextNormalX * outerWeight, y1 + nextNormalY * outerWeight);
      vertexCount += 2;
    }
  }
  x0 = i[(pointCount - 2) * 2];
  y0 = i[(pointCount - 2) * 2 + 1];
  x1 = i[(pointCount - 1) * 2];
  y1 = i[(pointCount - 1) * 2 + 1];
  normalX = -(y0 - y1);
  normalY = x0 - x1;
  normalLength = Math.sqrt(normalX * normalX + normalY * normalY);
  normalX /= normalLength;
  normalY /= normalLength;
  normalX *= halfWidth;
  normalY *= halfWidth;
  vertexBuffer.push(x1 - normalX * innerWeight, y1 - normalY * innerWeight);
  vertexBuffer.push(x1 + normalX * outerWeight, y1 + normalY * outerWeight);
  if (!isClosed) {
    if (strokeStyle.cap === "round") {
      vertexCount +=
        round(
          x1 - normalX * (innerWeight - outerWeight) * 0.5,
          y1 - normalY * (innerWeight - outerWeight) * 0.5,
          x1 - normalX * innerWeight,
          y1 - normalY * innerWeight,
          x1 + normalX * outerWeight,
          y1 + normalY * outerWeight,
          vertexBuffer,
          false,
        ) + 2;
    } else {
      if (strokeStyle.cap === "square") {
        vertexCount += square(x1, y1, normalX, normalY, innerWeight, outerWeight, false, vertexBuffer);
      }
    }
  }
  let minArea = 1e-4 * 1e-4;
  for (let i = vertexStart; i < vertexCount + vertexStart - 2; ++i) {
    x0 = vertexBuffer[i * 2];
    y0 = vertexBuffer[i * 2 + 1];
    x1 = vertexBuffer[(i + 1) * 2];
    y1 = vertexBuffer[(i + 1) * 2 + 1];
    x2 = vertexBuffer[(i + 2) * 2];
    y2 = vertexBuffer[(i + 2) * 2 + 1];
    !(Math.abs(x0 * (y1 - y2) + x1 * (y2 - y0) + x2 * (y0 - y1)) < minArea) && indices.push(i, i + 1, i + 2);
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
