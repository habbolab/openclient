var fround = Math.fround;
var farDistance = -1e3;
var scanYBias = 0.0010000000474974513;
var scanYEpsilon = fround(1e-8);
function rasterizeAir32AdfDistances(lines, setup) {
  return rasterizeAir32AdfDistancesAtScale(lines, setup, 3);
}
__name(rasterizeAir32AdfDistances, "rasterizeAir32AdfDistances");
function rasterizeAir32GrayscaleAdfDistances(lines, setup) {
  return rasterizeAir32AdfDistancesAtScale(lines, setup, 1);
}
__name(rasterizeAir32GrayscaleAdfDistances, "rasterizeAir32GrayscaleAdfDistances");
function rasterizeAir32AdfDistancesAtScale(lines, setup, scale) {
  validate(lines, setup);
  let width = setup.width * scale;
  let height = setup.height;
  let stepX = fround(1 / scale);
  let stepY = 1;
  let inverseX = scale;
  let inverseY = 1;
  let maxCutoff = fround(Math.max(Math.abs(fround(setup.outsideCutoff)), Math.abs(fround(setup.insideCutoff))));
  let float32Array = new Float32Array(width * height);
  float32Array.fill(farDistance);
  let grid = { width, height, stepX, stepY, inverseX, inverseY, values: float32Array };
  if (maxCutoff !== 0) {
    for (let line of lines) rasterizeLineRectangle(line, maxCutoff, grid);
    for (let line of lines) rasterizeEndpoint(line.to, maxCutoff, grid);
  }
  applyWindingSigns(lines, grid);
  return { width, height, values: float32Array };
}
__name(rasterizeAir32AdfDistancesAtScale, "rasterizeAir32AdfDistancesAtScale");
function rasterizeLineRectangle(line, cutoff, grid) {
  let { from, to } = line;
  let dx = fround(to.x - from.x);
  let dy = fround(to.y - from.y);
  let length = fround(Math.sqrt(dx * dx + dy * dy));
  if (!(length > 0)) return;
  let inverseLength = fround(1 / length);
  let normalX = fround(dy * inverseLength);
  let normalY = fround(-dx * inverseLength);
  if (normalX === 0 || normalY === 0) {
    rasterizeAxisLine(line, cutoff, normalX, normalY, grid);
    return;
  }
  let offsetX = fround(cutoff * normalX);
  let offsetY = fround(cutoff * normalY);
  let vertex = __name(
    (x, y, distance) => ({ x: fround(x * grid.inverseX), y: fround(y * grid.inverseY), distance }),
    "vertex",
  );
  let fromMinus = vertex(from.x - offsetX, from.y - offsetY, -cutoff);
  let fromPlus = vertex(from.x + offsetX, from.y + offsetY, cutoff);
  let toMinus = vertex(to.x - offsetX, to.y - offsetY, -cutoff);
  let toPlus = vertex(to.x + offsetX, to.y + offsetY, cutoff);
  let lineSlope = fround(((to.x - from.x) * grid.inverseX) / ((to.y - from.y) * grid.inverseY));
  let capSlope = fround((normalX * grid.inverseX) / (normalY * grid.inverseY));
  let capDistanceStep = fround(grid.stepY / normalY);
  let edges = [
    makeEdge(fromMinus, toMinus, lineSlope, 0),
    makeEdge(fromPlus, toPlus, lineSlope, 0),
    makeEdge(fromMinus, fromPlus, capSlope, capDistanceStep),
    makeEdge(toMinus, toPlus, capSlope, capDistanceStep),
  ];
  let distanceStepX = fround(normalX * grid.stepX);
  rasterizePolygonRows(edges, distanceStepX, grid);
}
__name(rasterizeLineRectangle, "rasterizeLineRectangle");
function makeEdge(start, end, xStep, distanceStep) {
  let top = start.y <= end.y ? start : end;
  let bottom = top === start ? end : start;
  let firstRow = Math.max(0, Math.ceil(top.y));
  let lastRow = Math.floor(bottom.y);
  let gap = fround(firstRow - top.y);
  let x = fround(gap * xStep + top.x);
  let distance = fround(gap * distanceStep + top.distance);
  let map = new Map();
  for (let i = firstRow; i <= lastRow; i++) {
    map.set(i, { x, distance });
    x = fround(x + xStep);
    distance = fround(distance + distanceStep);
  }
  return map;
}
__name(makeEdge, "makeEdge");
function rasterizePolygonRows(edges, distanceStep, grid) {
  for (let row = 0; row < grid.height; row++) {
    let crossings = [];
    for (let edge of edges) {
      let crossing = edge.get(row);
      if (crossing) {
        crossings.push(crossing);
      }
    }
    if (crossings.length < 2) continue;
    crossings.sort((a, b) => a.x - b.x);
    let leftCrossing = crossings[0];
    let rightCrossing = crossings.at(-1);
    let startX = Math.max(0, Math.ceil(leftCrossing.x));
    let endX = Math.min(grid.width - 1, Math.ceil(rightCrossing.x) - 1);
    if (startX > endX) continue;
    let distance = fround((startX - leftCrossing.x) * distanceStep + leftCrossing.distance);
    let index = row * grid.width + startX;
    for (let column = startX; column <= endX; column++, index++) {
      let signedDistance = -Math.abs(distance);
      if (Math.abs(signedDistance) <= Math.abs(grid.values[index])) {
        grid.values[index] = signedDistance;
      }
      distance = fround(distance + distanceStep);
    }
  }
}
__name(rasterizePolygonRows, "rasterizePolygonRows");
function rasterizeEndpoint(point, cutoff, grid) {
  let minX = Math.max(0, Math.ceil((point.x - cutoff) * grid.inverseX));
  let maxX = Math.min(grid.width - 1, Math.ceil((point.x + cutoff) * grid.inverseX) - 1);
  let minY = Math.max(0, Math.ceil((point.y - cutoff) * grid.inverseY));
  let maxY = Math.min(grid.height - 1, Math.ceil((point.y + cutoff) * grid.inverseY) - 1);
  if (minX > maxX || minY > maxY) return;
  let float32Array = new Float32Array(maxX - minX + 1);
  let xOffset = fround(minX * grid.stepX - point.x);
  for (let i = 0; i < float32Array.length; i++) {
    float32Array[i] = xOffset;
    xOffset = fround(xOffset + grid.stepX);
  }
  let yOffset = fround(minY * grid.stepY - point.y);
  for (let i = minY; i <= maxY; i++) {
    let index = i * grid.width + minX;
    for (let column = minX; column <= maxX; column++, index++) {
      let xDistance = float32Array[column - minX];
      let distanceSquared = fround(xDistance * xDistance + yOffset * yOffset);
      if (grid.values[index] * grid.values[index] >= distanceSquared) {
        grid.values[index] = -fround(Math.sqrt(distanceSquared));
      }
    }
    yOffset = fround(yOffset + grid.stepY);
  }
}
__name(rasterizeEndpoint, "rasterizeEndpoint");
function rasterizeAxisLine(line, cutoff, normalX, normalY, grid) {
  let isVertical = normalX !== 0;
  let minX = fround((isVertical ? line.from.x - cutoff : Math.min(line.from.x, line.to.x)) * grid.inverseX);
  let maxX = fround((isVertical ? line.from.x + cutoff : Math.max(line.from.x, line.to.x)) * grid.inverseX);
  let minY = fround((isVertical ? Math.min(line.from.y, line.to.y) : line.from.y - cutoff) * grid.inverseY);
  let maxY = fround((isVertical ? Math.max(line.from.y, line.to.y) : line.from.y + cutoff) * grid.inverseY);
  let firstColumn = Math.max(0, Math.ceil(minX));
  let lastColumn = Math.min(grid.width - 1, Math.ceil(maxX) - 1);
  let firstRow = Math.max(0, Math.ceil(minY));
  let lastRow = Math.min(grid.height - 1, Math.ceil(maxY) - 1);
  if (!(firstColumn > lastColumn || firstRow > lastRow))
    if (isVertical) {
      let startDistance = fround(line.from.x - firstColumn * grid.stepX);
      for (let i = firstRow; i <= lastRow; i++) {
        let columnDistance = startDistance;
        let index = i * grid.width + firstColumn;
        for (let column = firstColumn; column <= lastColumn; column++, index++) {
          let signedDistance = -Math.abs(columnDistance);
          if (Math.abs(signedDistance) <= Math.abs(grid.values[index])) {
            grid.values[index] = signedDistance;
          }
          columnDistance = fround(columnDistance - grid.stepX);
        }
      }
    } else {
      let rowDistance = fround(line.from.y - firstRow * grid.stepY);
      for (let i = firstRow; i <= lastRow; i++) {
        let signedDistance = -Math.abs(rowDistance);
        let index = i * grid.width + firstColumn;
        for (let column = firstColumn; column <= lastColumn; column++, index++)
          if (Math.abs(signedDistance) <= Math.abs(grid.values[index])) {
            grid.values[index] = signedDistance;
          }
        rowDistance = fround(rowDistance - grid.stepY);
      }
    }
}
__name(rasterizeAxisLine, "rasterizeAxisLine");
function applyWindingSigns(lines, grid) {
  let int8Array = new Int8Array(grid.width * grid.height);
  for (let line of lines) rasterizeWindingLine(line, int8Array, grid);
  for (let i = 0; i < grid.height; i++) {
    let winding = 0;
    let index = i * grid.width;
    for (let column = 0; column < grid.width; column++, index++) {
      winding = (winding + int8Array[index]) & 255;
      if (winding !== 0) {
        grid.values[index] = -grid.values[index];
      }
    }
  }
}
__name(applyWindingSigns, "applyWindingSigns");
function rasterizeWindingLine(line, windings, grid) {
  let fromX = fround(line.from.x * grid.inverseX);
  let toX = fround(line.to.x * grid.inverseX);
  let fromY = biasScanY(fround(line.from.y * grid.inverseY));
  let toY = biasScanY(fround(line.to.y * grid.inverseY));
  let fromRow = Math.trunc(fromY);
  let toRow = Math.trunc(toY);
  if (fromRow === toRow || (fromY < 0 && toY < 0)) return;
  let ascending = toY > fromY;
  let firstRow = (ascending ? fromY : toY) >= 0 ? (ascending ? fromRow : toRow) + 1 : 0;
  let lastRow = ascending ? toRow : fromRow;
  lastRow = Math.min(grid.height - 1, lastRow);
  if (firstRow > lastRow) return;
  let dx = fround(toX - fromX);
  let inverseDy = fround(1 / (toY - fromY));
  let startOffset = fround((firstRow - fromY) * inverseDy);
  let xStep = fround(dx * inverseDy);
  let x = fround(dx * startOffset + fromX + 1);
  let direction = ascending ? 1 : -1;
  let index = firstRow * grid.width;
  for (let row = firstRow; row <= lastRow; row++, index += grid.width) {
    let column = Math.trunc(x);
    if (column >= 0 && column < grid.width) {
      windings[index + column] += direction;
    }
    x = fround(x + xStep);
  }
}
__name(rasterizeWindingLine, "rasterizeWindingLine");
function biasScanY(y) {
  let truncated = Math.trunc(y);
  let fraction = truncated - y;
  if (fraction < 0) {
    fraction = -truncated - y;
  }
  return fround(fraction) <= scanYEpsilon ? fround(y - scanYBias) : y;
}
__name(biasScanY, "biasScanY");
function validate(lines, setup) {
  if (
    !Array.isArray(lines) ||
    lines.some(
      (line) =>
        !line?.from ||
        !line?.to ||
        !Number.isFinite(line.from.x) ||
        !Number.isFinite(line.from.y) ||
        !Number.isFinite(line.to.x) ||
        !Number.isFinite(line.to.y),
    )
  )
    throw new TypeError("lines must contain finite from/to points");
  if (
    !setup ||
    !Number.isInteger(setup.width) ||
    setup.width < 1 ||
    !Number.isInteger(setup.height) ||
    setup.height < 1 ||
    !Number.isFinite(setup.outsideCutoff) ||
    !Number.isFinite(setup.insideCutoff)
  )
    throw new TypeError("setup must contain dimensions and finite cutoffs");
}
__name(validate, "validate");
function reduceAir32LcdColor(red, green, blue, amount = 0.5) {
  for (let [channelName, channelValue] of Object.entries({ red, green, blue }))
    if (!Number.isInteger(channelValue) || channelValue < 0 || channelValue > 255)
      throw new RangeError(`${channelName} must be an 8-bit integer`);
  if (!Number.isFinite(amount)) throw new TypeError("amount must be finite");
  let threshold = Math.trunc((1 - amount) * 64);
  let gray = Math.floor(red * 0.299) + Math.floor(green * 0.587) + Math.floor(blue * 0.114);
  let distance = Math.abs(red - gray) + Math.abs(green - gray) + Math.abs(blue - gray);
  return distance <= threshold
    ? [red, green, blue]
    : [red, green, blue].map((channel) => gray + Math.trunc(((channel - gray) * threshold) / distance));
}
__name(reduceAir32LcdColor, "reduceAir32LcdColor");
function air32ColorType(color, globalAlpha = 255) {
  let [red, green, blue] = normalizeRgb(color);
  if (!Number.isInteger(globalAlpha) || globalAlpha < 0 || globalAlpha > 255)
    throw new RangeError("globalAlpha must be an 8-bit integer");
  let alphaScale = globalAlpha + 1;
  let scaledRed = Math.floor((red * alphaScale) / 256);
  let scaledGreen = Math.floor((green * alphaScale) / 256);
  let scaledBlue = Math.floor((blue * alphaScale) / 256);
  return 30 * scaledRed + 59 * scaledGreen + 11 * scaledBlue > 2e4 ? "light" : "dark";
}
__name(air32ColorType, "air32ColorType");
function normalizeRgb(color) {
  if (Number.isSafeInteger(color) && color >= 0 && color <= 16777215)
    return [color >>> 16, (color >>> 8) & 255, color & 255];
  if (
    (Array.isArray(color) || ArrayBuffer.isView(color)) &&
    color.length >= 3 &&
    [...color.slice(0, 3)].every((channel) => Number.isInteger(channel) && channel >= 0 && channel <= 255)
  )
    return [color[0], color[1], color[2]];
  throw new RangeError("color must be a 24-bit integer or RGB byte array");
}
__name(normalizeRgb, "normalizeRgb");
