var defaultQuadraticFlatness = 0.4;
var defaultFlatnessMode = "second-euclidean";
var subpixelOffsets = Object.freeze([-1 / 3, 0, 1 / 3]);
var oneThird = Math.fround(1 / 3);
function rasterizeAir32Imp1(path, setup) {
  validateSetup(setup);
  let lines =
    setup.quadraticFlatness === void 0 && setup.flatnessMode === void 0
      ? air32FlattenedPathToLines(air32TransformAndFlattenImp1(path, setup.matrix))
      : transformAndFlattenImp1(
          path,
          setup.matrix,
          setup.quadraticFlatness ?? defaultQuadraticFlatness,
          setup.flatnessMode ?? defaultFlatnessMode,
        );
  let rowStride = setup.rowStride ?? setup.width * 4;
  if (!Number.isSafeInteger(rowStride) || rowStride < setup.width * 4)
    throw new RangeError("rowStride is too small for BGRA8 output");
  let distanceField = rasterizeAir32AdfDistances(lines, setup);
  let uint8Array = new Uint8Array(rowStride * setup.height);
  for (let i = 0; i < setup.height; i++)
    for (let j = 0; j < setup.width; j++) {
      let subpixelMasks = subpixelOffsets.map((subpixelOffset, subpixelIndex) => {
        let sampleColumn = j * 3 + subpixelIndex - 1;
        let distance = sampleColumn < 0 ? -1e3 : distanceField.values[i * distanceField.width + sampleColumn];
        return air32DistanceToMask(distance, setup.outsideCutoff, setup.insideCutoff);
      });
      let channels =
        setup.useColorReduction === false
          ? subpixelMasks
          : reduceAir32LcdColor(
              subpixelMasks[0],
              subpixelMasks[1],
              subpixelMasks[2],
              setup.colorReductionAmount ?? 0.5,
            );
      let pixelOffset = i * rowStride + j * 4;
      uint8Array[pixelOffset] = channels[2];
      uint8Array[pixelOffset + 1] = channels[1];
      uint8Array[pixelOffset + 2] = channels[0];
      uint8Array[pixelOffset + 3] = channels[0] || channels[1] || channels[2] ? 255 : 0;
    }
  return {
    width: setup.width,
    height: setup.height,
    rowStride,
    pixels: uint8Array,
    lines,
    distances: distanceField.values,
  };
}
__name(rasterizeAir32Imp1, "rasterizeAir32Imp1");
function transformAndFlattenImp1(
  imp1,
  matrix,
  quadraticFlatness = defaultQuadraticFlatness,
  flatnessMode = "perpendicular",
) {
  if (!imp1 || !Array.isArray(imp1.commands)) throw new TypeError("imp1.commands must be an array");
  if (!Array.isArray(matrix) || matrix.length < 6 || matrix.slice(0, 6).some((value) => !Number.isFinite(value)))
    throw new TypeError("matrix must contain six finite affine values");
  if (!Number.isFinite(quadraticFlatness) || quadraticFlatness <= 0)
    throw new RangeError("quadratic tolerance must be positive");
  if (!["perpendicular", "second-euclidean", "second-max", "second-manhattan"].includes(flatnessMode))
    throw new RangeError("unsupported quadratic flatness mode");
  let [xScale, xShear, translateX, yShear, yScale, translateY] = matrix;
  let fround = Math.fround;
  let transformPoint = __name(
    (x, y) => ({
      x: fround(fround(fround(xScale * x) + fround(xShear * y)) + translateX),
      y: fround(fround(fround(yShear * x) + fround(yScale * y)) + translateY),
    }),
    "transform",
  );
  let lines = [];
  let currentPoint = null;
  for (let command of imp1.commands) {
    let point = transformPoint(command.x, command.y);
    if (command.opcode === 0) currentPoint = point;
    else if (command.opcode === 1) {
      if (!currentPoint) throw new Error("IMP1 line occurs before a move");
      lines.push({ from: currentPoint, to: point });
      currentPoint = point;
    } else if (command.opcode === 2) {
      if (!currentPoint) throw new Error("IMP1 quadratic occurs before a move");
      let controlPoint = transformPoint(command.controlX, command.controlY);
      flattenQuadratic(lines, currentPoint, controlPoint, point, quadraticFlatness, flatnessMode, 0);
      currentPoint = point;
    } else throw new Error(`unsupported IMP1 opcode ${command.opcode}`);
  }
  return lines;
}
__name(transformAndFlattenImp1, "transformAndFlattenImp1");
function flattenQuadratic(lines, start, control, end, tolerance, flatnessMode, depth) {
  if (depth >= 16 || quadraticFlatness(start, control, end, flatnessMode) <= tolerance) {
    lines.push({ from: start, to: end });
    return;
  }
  let firstMidpoint = midpoint(start, control);
  let secondMidpoint = midpoint(control, end);
  let splitPoint = midpoint(firstMidpoint, secondMidpoint);
  flattenQuadratic(lines, start, firstMidpoint, splitPoint, tolerance, flatnessMode, depth + 1);
  flattenQuadratic(lines, splitPoint, secondMidpoint, end, tolerance, flatnessMode, depth + 1);
}
__name(flattenQuadratic, "flattenQuadratic");
function quadraticFlatness(start, control, end, flatnessMode) {
  if (flatnessMode === "perpendicular") return Math.sqrt(pointLineSquaredDistance(control.x, control.y, start, end));
  let secondDeltaX = start.x - 2 * control.x + end.x;
  let secondDeltaY = start.y - 2 * control.y + end.y;
  return flatnessMode === "second-euclidean"
    ? Math.hypot(secondDeltaX, secondDeltaY)
    : flatnessMode === "second-max"
      ? Math.max(Math.abs(secondDeltaX), Math.abs(secondDeltaY))
      : Math.abs(secondDeltaX) + Math.abs(secondDeltaY);
}
__name(quadraticFlatness, "quadraticFlatness");
function midpoint(first, second) {
  return {
    x: Math.fround(Math.fround(first.x + second.x) * 0.5),
    y: Math.fround(Math.fround(first.y + second.y) * 0.5),
  };
}
__name(midpoint, "midpoint");
function pointLineSquaredDistance(pointX, pointY, lineStart, lineEnd) {
  let lineDx = lineEnd.x - lineStart.x;
  let lineDy = lineEnd.y - lineStart.y;
  let lineLengthSquared = lineDx * lineDx + lineDy * lineDy;
  let projection =
    lineLengthSquared === 0
      ? 0
      : Math.max(
          0,
          Math.min(1, ((pointX - lineStart.x) * lineDx + (pointY - lineStart.y) * lineDy) / lineLengthSquared),
        );
  let closestX = lineStart.x + projection * lineDx;
  let closestY = lineStart.y + projection * lineDy;
  return (pointX - closestX) ** 2 + (pointY - closestY) ** 2;
}
__name(pointLineSquaredDistance, "pointLineSquaredDistance");
function validateSetup(setup) {
  if (
    !setup ||
    !Number.isSafeInteger(setup.width) ||
    setup.width < 1 ||
    !Number.isSafeInteger(setup.height) ||
    setup.height < 1
  )
    throw new TypeError("setup must contain positive integer width and height");
  for (let cutoffName of ["outsideCutoff", "insideCutoff"])
    if (!Number.isFinite(setup[cutoffName])) throw new TypeError(`setup.${cutoffName} must be finite`);
}
__name(validateSetup, "validateSetup");
