var ___ar = Object.freeze([0.125, 0.375, 0.625, 0.875]);
function rasterizeAir32NormalImp1(
  i,
  { sampleMasks: e, width: t, height: r, originX: a, baselineY: s, size: o, emSquare: d },
) {
  validateRasterArguments(i, { sampleMasks: e, width: t, height: r, originX: a, baselineY: s, size: o, emSquare: d });
  if (i.pathType !== 0) throw new RangeError("exact AIR32 NORMAL rasterization currently supports filled IMP1 paths");
  let f = (20 * (o / d)) / i.normalizationFactor;
  let l = transformLineCommands(i, a, s, f);
  if (l.length === 0) return e;
  let { firstX: b, lastX: _, firstY: u, lastY: p } = rasterBounds(l, t, r);
  for (let i = u; i < p; i++)
    for (let j = b; j < _; j++) {
      let w = 0;
      let I = 1;
      for (let C of ___ar) {
        let W = i + C;
        for (let T of ___ar) {
          if (hasNonZeroWinding(l, j + T, W)) {
            w |= I;
          }
          I <<= 1;
        }
      }
      e[i * t + j] |= w;
    }
  return e;
}
__name(rasterizeAir32NormalImp1, "rasterizeAir32NormalImp1");
function rasterizeAirLowNormalImp1(
  i,
  { coverage: e, width: t, height: r, originX: a, baselineY: s, size: o, emSquare: d },
) {
  validateLowRasterArguments(i, { coverage: e, width: t, height: r, originX: a, baselineY: s, size: o, emSquare: d });
  validateLineOnlyImp1(i);
  let f = (20 * (o / d)) / i.normalizationFactor;
  let l = transformLineCommands(i, a, s, f);
  if (l.length === 0) return e;
  let { firstX: b, lastX: _, firstY: u, lastY: p } = rasterBounds(l, t, r);
  for (let i = u; i < p; i++) {
    let v = i + 0.5;
    for (let j = b; j < _; j++)
      if (hasNonZeroWinding(l, j + 0.5, v)) {
        e[i * t + j] = 255;
      }
  }
  return e;
}
__name(rasterizeAirLowNormalImp1, "rasterizeAirLowNormalImp1");
function normalSampleMaskCount(i) {
  if (!Number.isSafeInteger(i) || i < 0 || i > 65535)
    throw new RangeError("NORMAL sample mask must be an unsigned 16-bit integer");
  let e = i;
  e = e - ((e >>> 1) & 21845);
  e = (e & 13107) + ((e >>> 2) & 13107);
  e = (e + (e >>> 4)) & 3855;
  return (e + (e >>> 8)) & 31;
}
__name(normalSampleMaskCount, "normalSampleMaskCount");
function transformLineCommands(i, e, t, r) {
  let a = [];
  let s = null;
  for (let o of i.commands) {
    let d = { x: e + (o.x - i.referenceX) * r, y: t + (i.referenceY - o.y) * r };
    if (o.opcode === 0) {
      s = d;
      continue;
    }
    if (o.opcode === 2)
      throw new RangeError("exact AIR32 NORMAL rasterization currently requires line-only IMP1 outlines");
    if (o.opcode !== 1) throw new RangeError(`unsupported IMP1 opcode ${o.opcode}`);
    if (s === null) throw new Error("IMP1 line command precedes its move command");
    a.push({ fromX: s.x, fromY: s.y, toX: d.x, toY: d.y });
    s = d;
  }
  return a;
}
__name(transformLineCommands, "transformLineCommands");
function rasterBounds(i, e, t) {
  let r = 1 / 0;
  let a = -1 / 0;
  let s = 1 / 0;
  let o = -1 / 0;
  for (let d of i) {
    r = Math.min(r, d.fromX, d.toX);
    a = Math.max(a, d.fromX, d.toX);
    s = Math.min(s, d.fromY, d.toY);
    o = Math.max(o, d.fromY, d.toY);
  }
  return {
    firstX: Math.max(0, Math.floor(r) - 1),
    lastX: Math.min(e, Math.ceil(a) + 1),
    firstY: Math.max(0, Math.floor(s) - 1),
    lastY: Math.min(t, Math.ceil(o) + 1),
  };
}
__name(rasterBounds, "rasterBounds");
function hasNonZeroWinding(i, e, t) {
  let r = 0;
  for (let a of i) {
    let s = a.toX - a.fromX;
    let o = a.toY - a.fromY;
    let d = s * (t - a.fromY) - (e - a.fromX) * o;
    if (a.fromY <= t) {
      if (a.toY > t && d > 0) {
        r++;
      }
    } else {
      if (a.toY <= t && d < 0) {
        r--;
      }
    }
  }
  return r !== 0;
}
__name(hasNonZeroWinding, "hasNonZeroWinding");
function validateRasterArguments(i, e) {
  if (
    !i ||
    !Array.isArray(i.commands) ||
    !Number.isFinite(i.normalizationFactor) ||
    i.normalizationFactor === 0 ||
    !Number.isFinite(i.referenceX) ||
    !Number.isFinite(i.referenceY)
  )
    throw new TypeError("imp1 must be a parsed, normalized IMP1 glyph");
  let { sampleMasks: t, width: r, height: a } = e;
  if (
    !(t instanceof Uint16Array) ||
    !Number.isSafeInteger(r) ||
    r <= 0 ||
    !Number.isSafeInteger(a) ||
    a <= 0 ||
    t.length !== r * a
  )
    throw new TypeError("sampleMasks must be a width-by-height Uint16Array");
  for (let s of ["originX", "baselineY", "size", "emSquare"])
    if (!Number.isFinite(e[s])) throw new TypeError(`${s} must be finite`);
  if (e.size <= 0 || e.emSquare <= 0) throw new RangeError("size and emSquare must be positive");
}
__name(validateRasterArguments, "validateRasterArguments");
function validateLowRasterArguments(i, e) {
  if (
    !i ||
    !Array.isArray(i.commands) ||
    !Number.isFinite(i.normalizationFactor) ||
    i.normalizationFactor === 0 ||
    !Number.isFinite(i.referenceX) ||
    !Number.isFinite(i.referenceY)
  )
    throw new TypeError("imp1 must be a parsed, normalized IMP1 glyph");
  let { coverage: t, width: r, height: a } = e;
  if (
    !(t instanceof Uint8Array) ||
    !Number.isSafeInteger(r) ||
    r <= 0 ||
    !Number.isSafeInteger(a) ||
    a <= 0 ||
    t.length !== r * a
  )
    throw new TypeError("coverage must be a width-by-height Uint8Array");
  for (let s of ["originX", "baselineY", "size", "emSquare"])
    if (!Number.isFinite(e[s])) throw new TypeError(`${s} must be finite`);
  if (e.size <= 0 || e.emSquare <= 0) throw new RangeError("size and emSquare must be positive");
}
__name(validateLowRasterArguments, "validateLowRasterArguments");
function validateLineOnlyImp1(i) {
  if (i.pathType !== 0) throw new RangeError("exact AIR LOW NORMAL rasterization currently supports filled IMP1 paths");
}
__name(validateLineOnlyImp1, "validateLineOnlyImp1");
function createAir32RetainedBitmap(i, e) {
  if (!Number.isSafeInteger(i) || i < 1 || !Number.isSafeInteger(e) || e < 1)
    throw new RangeError("retained bitmap dimensions must be positive integers");
  return new Uint8ClampedArray(i * e * 4);
}
__name(createAir32RetainedBitmap, "createAir32RetainedBitmap");
function compositeAir32RetainedCoverage(i, e, t, r) {
  if (!(i instanceof Uint8Array || i instanceof Uint8ClampedArray))
    throw new TypeError("destination must be an 8-bit typed array");
  if (!Number.isSafeInteger(e) || e < 0 || e + 3 >= i.length)
    throw new RangeError("retained destination offset is out of bounds");
  if (!Number.isInteger(r) || r < 0 || r > 255) throw new RangeError("coverage must be an 8-bit integer");
  if (r === 0) return;
  let a = premultiplyAir32Color(t);
  let s = a[3];
  for (let o = 0; o < 3; o++) i[e + o] = blendAir32Component(i[e + o], a[o], s, r);
  i[e + 3] = blendAir32Component(i[e + 3], s, s, r);
}
__name(compositeAir32RetainedCoverage, "compositeAir32RetainedCoverage");
function setAir32NormalRetainedCoverage(i, e, t, r) {
  if (!(i instanceof Uint8Array || i instanceof Uint8ClampedArray))
    throw new TypeError("destination must be an 8-bit typed array");
  if (!Number.isSafeInteger(e) || e < 0 || e + 3 >= i.length)
    throw new RangeError("retained destination offset is out of bounds");
  if (!Number.isInteger(r) || r < 0 || r > 255) throw new RangeError("coverage must be an 8-bit integer");
  if (r === 0) return;
  let a = normalizeOpaqueForeground(t);
  i[e] = (a[0] * (r + 1)) >> 8;
  i[e + 1] = (a[1] * (r + 1)) >> 8;
  i[e + 2] = (a[2] * (r + 1)) >> 8;
  i[e + 3] = r;
}
__name(setAir32NormalRetainedCoverage, "setAir32NormalRetainedCoverage");
function compositeAir32RetainedToOpaque(i, e) {
  if (!(i instanceof Uint8Array || i instanceof Uint8ClampedArray) || i.length % 4 !== 0)
    throw new TypeError("retained must contain premultiplied RGBA bytes");
  let t = normalizeOpaqueBackground(e);
  let uint8ClampedArray = new Uint8ClampedArray(i.length);
  for (let a = 0; a < i.length; a += 4) {
    let o = 256 - i[a + 3];
    for (let j = 0; j < 3; j++) uint8ClampedArray[a + j] = Math.min(255, i[a + j] + ((t[j] * o) >> 8));
    uint8ClampedArray[a + 3] = 255;
  }
  return uint8ClampedArray;
}
__name(compositeAir32RetainedToOpaque, "compositeAir32RetainedToOpaque");
function normalizeOpaqueForeground(i) {
  if (
    (!Array.isArray(i) && !ArrayBuffer.isView(i)) ||
    i.length !== 4 ||
    [...i].some((e) => !Number.isInteger(e) || e < 0 || e > 255)
  )
    throw new RangeError("foreground must contain RGBA bytes");
  if (i[3] !== 255) throw new RangeError("exact AIR32 NORMAL retained rendering requires opaque text");
  return i;
}
__name(normalizeOpaqueForeground, "normalizeOpaqueForeground");
function normalizeOpaqueBackground(i) {
  if (
    (!Array.isArray(i) && !ArrayBuffer.isView(i)) ||
    i.length !== 4 ||
    [...i].some((e) => !Number.isInteger(e) || e < 0 || e > 255)
  )
    throw new RangeError("background must contain RGBA bytes");
  if (i[3] !== 255) throw new RangeError("retained destination background must be opaque");
  return i;
}
__name(normalizeOpaqueBackground, "normalizeOpaqueBackground");
