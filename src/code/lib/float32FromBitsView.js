var float32FromBitsView = new DataView(new ArrayBuffer(4));
function float32FromBits(i) {
  float32FromBitsView.setUint32(0, i >>> 0, true);
  return float32FromBitsView.getFloat32(0, true);
}
__name(float32FromBits, "float32FromBits");
function air32GlyphRasterKey(i, e, t = []) {
  if (!Number.isSafeInteger(i)) throw new TypeError("glyphId must be a safe integer");
  return [i, ...e.matrixBits, e.width, e.height, ...t].join(":");
}
__name(air32GlyphRasterKey, "air32GlyphRasterKey");
function setupAxis(i, e, t, r) {
  let a = Math.fround;
  let s = a(e * t);
  let o = a(i - s);
  let d = Math.floor(o - (r ? oneThirdBias : 0));
  let c = a(a(o - 0.5) - d);
  return { scaledReference: s, biasedPen: o, offset: d, translation: c };
}
__name(setupAxis, "setupAxis");
function finitePositive(i, e) {
  if (!Number.isFinite(i) || i <= 0) throw new RangeError(`${e} must be positive and finite`);
  return i;
}
__name(finitePositive, "finitePositive");
function parseImp1(i) {
  let e = asUint8Array(i);
  if (e.byteLength < 80) throw new RangeError("IMP1 block is shorter than its 0x50-byte header");
  let t = new DataView(e.buffer, e.byteOffset, e.byteLength);
  if (t.getUint32(0, true) !== 1229803569) throw new Error("invalid IMP1 magic");
  let a = t.getUint32(4, true);
  let s = t.getUint32(8, true);
  let o = t.getUint32(12, true);
  if (s !== 80) throw new Error(`unsupported IMP1 header size ${s}`);
  let d = s + o * 20;
  if (a !== d || a > e.byteLength)
    throw new Error(`inconsistent IMP1 size: header declares ${a}, commands require ${d}`);
  let c = {
    magic: "IMP1",
    totalBytes: a,
    headerBytes: s,
    commandCount: o,
    userId: t.getUint32(16, true),
    normalizationFactor: t.getFloat32(20, true),
    normalizedEm: t.getFloat32(24, true),
    pathType: t.getUint32(28, true),
    strokeWidth: t.getFloat32(32, true),
    referenceX: t.getFloat32(36, true),
    referenceY: t.getFloat32(40, true),
    bounds: {
      xMin: t.getFloat32(44, true),
      yMin: t.getFloat32(48, true),
      xMax: t.getFloat32(52, true),
      yMax: t.getFloat32(56, true),
    },
    encodedSaz: [t.getUint32(60, true), t.getUint32(64, true), t.getUint32(68, true), t.getUint32(72, true)],
    sazMask: t.getUint32(76, true),
    commands: [],
  };
  if (c.pathType !== 0 && c.pathType !== 1) throw new Error(`unsupported IMP1 path type ${c.pathType}`);
  for (let f = 0; f < o; f++) {
    let l = s + f * 20;
    let b = t.getUint32(l, true);
    if (b > 2) throw new Error(`unsupported IMP1 opcode ${b}`);
    c.commands.push({
      opcode: b,
      type: ["move", "line", "quadratic"][b],
      x: t.getFloat32(l + 4, true),
      y: t.getFloat32(l + 8, true),
      controlX: t.getFloat32(l + 12, true),
      controlY: t.getFloat32(l + 16, true),
    });
  }
  return c;
}
__name(parseImp1, "parseImp1");
function asUint8Array(i) {
  if (i instanceof Uint8Array) return i;
  if (i instanceof ArrayBuffer) return new Uint8Array(i);
  if (ArrayBuffer.isView(i)) return new Uint8Array(i.buffer, i.byteOffset, i.byteLength);
  throw new TypeError("IMP1 input must be an ArrayBuffer or typed array");
}
__name(asUint8Array, "asUint8Array");
function prepareAir32NativeProfile(i) {
  if (!i || !Array.isArray(i.glyphs)) throw new TypeError("native profile must contain a glyphs array");
  let e = new Map();
  for (let t of i.glyphs) {
    if (!Number.isSafeInteger(t.codepoint) || typeof t.imp1Base64 != "string")
      throw new TypeError("native glyph records require codepoint and imp1Base64");
    let r = parseImp1(decodeBase64(t.imp1Base64));
    if (r.userId !== t.codepoint) throw new Error(`IMP1 user id does not match U+${t.codepoint.toString(16)}`);
    let a = (t.renders ?? []).map((s) => {
      let o = s.rawImageBase64 ? decodeBase64(s.rawImageBase64) : null;
      if (o && o.length !== s.rowStride * s.imageHeight)
        throw new Error(`raw mapper image has an invalid size for U+${t.codepoint.toString(16)}`);
      return { ...s, rawImage: o };
    });
    e.set(t.codepoint, { ...t, imp1: r, renders: a });
  }
  return { schemaVersion: i.schemaVersion, runtime: i.runtime, fontSha256: i.fontSha256, glyphs: e, source: i };
}
__name(prepareAir32NativeProfile, "prepareAir32NativeProfile");
function decodeBase64(i) {
  if (typeof globalThis.atob == "function") {
    let e = globalThis.atob(i);
    let t = new Uint8Array(e.length);
    for (let r = 0; r < e.length; r++) t[r] = e.charCodeAt(r);
    return t;
  }
  throw new Error("a standards-compatible atob implementation is required");
}
__name(decodeBase64, "decodeBase64");
