var float32BitsView = new DataView(new ArrayBuffer(4));
function float32Bits(i) {
  if (!Number.isFinite(i)) throw new TypeError("value must be finite");
  float32BitsView.setFloat32(0, i, true);
  return float32BitsView.getUint32(0, true);
}
__name(float32Bits, "float32Bits");
function air32TransformAndFlattenImp1(i, e) {
  if (!i || !Array.isArray(i.commands)) throw new TypeError("imp1 must be a parsed IMP1 glyph");
  if (i.pathType !== 0) throw new RangeError("only filled IMP1 paths are currently supported");
  if (!Array.isArray(e) || e.length < 6 || e.slice(0, 6).some((_) => !Number.isFinite(_)))
    throw new TypeError("matrix must contain six finite affine components");
  let fround = Math.fround;
  let [r, a, s, o, d, c] = e;
  let f = __name((_, u) => ({ x: fround(_ * r + u * a + s), y: fround(_ * o + u * d + c) }), "transform");
  let l = [];
  let b = { x: 0, y: 0 };
  for (let _ of i.commands) {
    let u = f(_.x, _.y);
    if (_.opcode === 0) {
      l.push({ opcode: 0, type: "move", ...u });
      b = u;
      continue;
    }
    if (_.opcode === 1) {
      l.push({ opcode: 1, type: "line", ...u });
      b = u;
      continue;
    }
    if (_.opcode !== 2) throw new RangeError(`unsupported IMP1 opcode ${_.opcode}`);
    let p = f(_.controlX, _.controlY);
    let m = fround(p.x - (u.x + b.x) * 0.5);
    let v = fround(p.y - (u.y + b.y) * 0.5);
    let w = fround(Math.sqrt(m * m + v * v));
    let I = Math.trunc(Math.sqrt(w * 5)) + 1;
    let C = fround(1 / I);
    let W = C;
    for (let i = 1; i < I; ++i) {
      let k = fround(1 - W);
      let S = fround(k * k);
      let V = fround((W + W) * k);
      let z = fround(W * W);
      l.push({
        opcode: 1,
        type: "line",
        x: fround(b.x * S + p.x * V + u.x * z),
        y: fround(b.y * S + p.y * V + u.y * z),
      });
      W = fround(W + C);
    }
    l.push({ opcode: 1, type: "line", ...u });
    b = u;
  }
  return { pathType: i.pathType, strokeWidth: 0, commandCount: l.length, commands: l };
}
__name(air32TransformAndFlattenImp1, "air32TransformAndFlattenImp1");
function air32FlattenedPathToLines(i) {
  if (!i || !Array.isArray(i.commands)) throw new TypeError("path must contain flattened commands");
  let e = [];
  let t = null;
  for (let r of i.commands) {
    let a = { x: r.x, y: r.y };
    if (r.opcode === 0) t = a;
    else if (r.opcode === 1) {
      if (t === null) throw new Error("line command precedes a move");
      e.push({ from: t, to: a });
      t = a;
    } else throw new RangeError(`flattened path retained opcode ${r.opcode}`);
  }
  return e;
}
__name(air32FlattenedPathToLines, "air32FlattenedPathToLines");
