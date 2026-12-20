var defaultQuadraticFlatness = 0.4;
var defaultFlatnessMode = "second-euclidean";
var subpixelOffsets = Object.freeze([-1 / 3, 0, 1 / 3]);
var oneThird = Math.fround(1 / 3);
function rasterizeAir32Imp1(i, e) {
  validateSetup(e);
  let t =
    e.quadraticFlatness === void 0 && e.flatnessMode === void 0
      ? air32FlattenedPathToLines(air32TransformAndFlattenImp1(i, e.matrix))
      : transformAndFlattenImp1(
          i,
          e.matrix,
          e.quadraticFlatness ?? defaultQuadraticFlatness,
          e.flatnessMode ?? defaultFlatnessMode,
        );
  let rowStride = e.rowStride ?? e.width * 4;
  if (!Number.isSafeInteger(rowStride) || rowStride < e.width * 4)
    throw new RangeError("rowStride is too small for BGRA8 output");
  let a = rasterizeAir32AdfDistances(t, e);
  let uint8Array = new Uint8Array(rowStride * e.height);
  for (let i = 0; i < e.height; i++)
    for (let j = 0; j < e.width; j++) {
      let c = subpixelOffsets.map((b, _) => {
        let u = j * 3 + _ - 1;
        let p = u < 0 ? -1e3 : a.values[i * a.width + u];
        return air32DistanceToMask(p, e.outsideCutoff, e.insideCutoff);
      });
      let f = e.useColorReduction === false ? c : reduceAir32LcdColor(c[0], c[1], c[2], e.colorReductionAmount ?? 0.5);
      let l = i * rowStride + j * 4;
      uint8Array[l] = f[2];
      uint8Array[l + 1] = f[1];
      uint8Array[l + 2] = f[0];
      uint8Array[l + 3] = f[0] || f[1] || f[2] ? 255 : 0;
    }
  return { width: e.width, height: e.height, rowStride, pixels: uint8Array, lines: t, distances: a.values };
}
__name(rasterizeAir32Imp1, "rasterizeAir32Imp1");
function transformAndFlattenImp1(i, e, t = defaultQuadraticFlatness, r = "perpendicular") {
  if (!i || !Array.isArray(i.commands)) throw new TypeError("imp1.commands must be an array");
  if (!Array.isArray(e) || e.length < 6 || e.slice(0, 6).some((p) => !Number.isFinite(p)))
    throw new TypeError("matrix must contain six finite affine values");
  if (!Number.isFinite(t) || t <= 0) throw new RangeError("quadratic tolerance must be positive");
  if (!["perpendicular", "second-euclidean", "second-max", "second-manhattan"].includes(r))
    throw new RangeError("unsupported quadratic flatness mode");
  let [a, s, o, d, c, f] = e;
  let fround = Math.fround;
  let b = __name(
    (p, m) => ({
      x: fround(fround(fround(a * p) + fround(s * m)) + o),
      y: fround(fround(fround(d * p) + fround(c * m)) + f),
    }),
    "transform",
  );
  let _ = [];
  let u = null;
  for (let p of i.commands) {
    let m = b(p.x, p.y);
    if (p.opcode === 0) u = m;
    else if (p.opcode === 1) {
      if (!u) throw new Error("IMP1 line occurs before a move");
      _.push({ from: u, to: m });
      u = m;
    } else if (p.opcode === 2) {
      if (!u) throw new Error("IMP1 quadratic occurs before a move");
      let v = b(p.controlX, p.controlY);
      flattenQuadratic(_, u, v, m, t, r, 0);
      u = m;
    } else throw new Error(`unsupported IMP1 opcode ${p.opcode}`);
  }
  return _;
}
__name(transformAndFlattenImp1, "transformAndFlattenImp1");
function flattenQuadratic(i, e, t, r, a, s, o) {
  if (o >= 16 || quadraticFlatness(e, t, r, s) <= a) {
    i.push({ from: e, to: r });
    return;
  }
  let d = midpoint(e, t);
  let c = midpoint(t, r);
  let f = midpoint(d, c);
  flattenQuadratic(i, e, d, f, a, s, o + 1);
  flattenQuadratic(i, f, c, r, a, s, o + 1);
}
__name(flattenQuadratic, "flattenQuadratic");
function quadraticFlatness(i, e, t, r) {
  if (r === "perpendicular") return Math.sqrt(pointLineSquaredDistance(e.x, e.y, i, t));
  let a = i.x - 2 * e.x + t.x;
  let s = i.y - 2 * e.y + t.y;
  return r === "second-euclidean"
    ? Math.hypot(a, s)
    : r === "second-max"
      ? Math.max(Math.abs(a), Math.abs(s))
      : Math.abs(a) + Math.abs(s);
}
__name(quadraticFlatness, "quadraticFlatness");
function midpoint(i, e) {
  return { x: Math.fround(Math.fround(i.x + e.x) * 0.5), y: Math.fround(Math.fround(i.y + e.y) * 0.5) };
}
__name(midpoint, "midpoint");
function pointLineSquaredDistance(i, e, t, r) {
  let a = r.x - t.x;
  let s = r.y - t.y;
  let o = a * a + s * s;
  let d = o === 0 ? 0 : Math.max(0, Math.min(1, ((i - t.x) * a + (e - t.y) * s) / o));
  let c = t.x + d * a;
  let f = t.y + d * s;
  return (i - c) ** 2 + (e - f) ** 2;
}
__name(pointLineSquaredDistance, "pointLineSquaredDistance");
function validateSetup(i) {
  if (!i || !Number.isSafeInteger(i.width) || i.width < 1 || !Number.isSafeInteger(i.height) || i.height < 1)
    throw new TypeError("setup must contain positive integer width and height");
  for (let e of ["outsideCutoff", "insideCutoff"])
    if (!Number.isFinite(i[e])) throw new TypeError(`setup.${e} must be finite`);
}
__name(validateSetup, "validateSetup");
