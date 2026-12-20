var GridLineInterpolation = class GridLineInterpolation {
  static {
    __name(this, "GridLineInterpolation");
  }
  static interpolationPointsLow(startX, startY, endX, endY) {
    let points = [];
    let deltaX = endX - startX;
    let deltaY = endY - startY;
    let stepY = 1;
    if (deltaY < 0) {
      stepY = -1;
      deltaY = -deltaY;
    }
    let error = 2 * deltaY - deltaX;
    let y = startY;
    for (let i = startX; i <= endX; i++) {
      points.push({ x: i, y });
      if (error > 0) {
        y += stepY;
        error += 2 * (deltaY - deltaX);
      } else {
        error += 2 * deltaY;
      }
    }
    return points;
  }
  static interpolationPointsHigh(startX, startY, endX, endY) {
    let points = [];
    let deltaX = endX - startX;
    let deltaY = endY - startY;
    let stepX = 1;
    if (deltaX < 0) {
      stepX = -1;
      deltaX = -deltaX;
    }
    let error = 2 * deltaX - deltaY;
    let x = startX;
    for (let i = startY; i <= endY; i++) {
      points.push({ x, y: i });
      if (error > 0) {
        x += stepX;
        error += 2 * (deltaX - deltaY);
      } else {
        error += 2 * deltaX;
      }
    }
    return points;
  }
  static interpolationPoints(startX, startY, endX, endY) {
    return Math.abs(endY - startY) < Math.abs(endX - startX)
      ? startX > endX
        ? GridLineInterpolation.interpolationPointsLow(endX, endY, startX, startY)
        : GridLineInterpolation.interpolationPointsLow(startX, startY, endX, endY)
      : startY > endY
        ? GridLineInterpolation.interpolationPointsHigh(endX, endY, startX, startY)
        : GridLineInterpolation.interpolationPointsHigh(startX, startY, endX, endY);
  }
};
