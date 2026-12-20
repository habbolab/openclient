var float32BitsView = new DataView(new ArrayBuffer(4));
function float32Bits(value) {
  if (!Number.isFinite(value)) throw new TypeError("value must be finite");
  float32BitsView.setFloat32(0, value, true);
  return float32BitsView.getUint32(0, true);
}
__name(float32Bits, "float32Bits");
function air32TransformAndFlattenImp1(imp1, matrix) {
  if (!imp1 || !Array.isArray(imp1.commands)) throw new TypeError("imp1 must be a parsed IMP1 glyph");
  if (imp1.pathType !== 0) throw new RangeError("only filled IMP1 paths are currently supported");
  if (
    !Array.isArray(matrix) ||
    matrix.length < 6 ||
    matrix.slice(0, 6).some((component) => !Number.isFinite(component))
  )
    throw new TypeError("matrix must contain six finite affine components");
  let fround = Math.fround;
  let [xx, xy, tx, yx, yy, ty] = matrix;
  let transform = __name((x, y) => ({ x: fround(x * xx + y * xy + tx), y: fround(x * yx + y * yy + ty) }), "transform");
  let flattened = [];
  let previous = { x: 0, y: 0 };
  for (let command of imp1.commands) {
    let point = transform(command.x, command.y);
    if (command.opcode === 0) {
      flattened.push({ opcode: 0, type: "move", ...point });
      previous = point;
      continue;
    }
    if (command.opcode === 1) {
      flattened.push({ opcode: 1, type: "line", ...point });
      previous = point;
      continue;
    }
    if (command.opcode !== 2) throw new RangeError(`unsupported IMP1 opcode ${command.opcode}`);
    let control = transform(command.controlX, command.controlY);
    let deviationX = fround(control.x - (point.x + previous.x) * 0.5);
    let deviationY = fround(control.y - (point.y + previous.y) * 0.5);
    let deviation = fround(Math.sqrt(deviationX * deviationX + deviationY * deviationY));
    let segmentCount = Math.trunc(Math.sqrt(deviation * 5)) + 1;
    let step = fround(1 / segmentCount);
    let curveT = step;
    for (let i = 1; i < segmentCount; ++i) {
      let inverseT = fround(1 - curveT);
      let inverseSquared = fround(inverseT * inverseT);
      let cross = fround((curveT + curveT) * inverseT);
      let tSquared = fround(curveT * curveT);
      flattened.push({
        opcode: 1,
        type: "line",
        x: fround(previous.x * inverseSquared + control.x * cross + point.x * tSquared),
        y: fround(previous.y * inverseSquared + control.y * cross + point.y * tSquared),
      });
      curveT = fround(curveT + step);
    }
    flattened.push({ opcode: 1, type: "line", ...point });
    previous = point;
  }
  return { pathType: imp1.pathType, strokeWidth: 0, commandCount: flattened.length, commands: flattened };
}
__name(air32TransformAndFlattenImp1, "air32TransformAndFlattenImp1");
function air32FlattenedPathToLines(path) {
  if (!path || !Array.isArray(path.commands)) throw new TypeError("path must contain flattened commands");
  let lines = [];
  let current = null;
  for (let command of path.commands) {
    let point = { x: command.x, y: command.y };
    if (command.opcode === 0) current = point;
    else if (command.opcode === 1) {
      if (current === null) throw new Error("line command precedes a move");
      lines.push({ from: current, to: point });
      current = point;
    } else throw new RangeError(`flattened path retained opcode ${command.opcode}`);
  }
  return lines;
}
__name(air32FlattenedPathToLines, "air32FlattenedPathToLines");
