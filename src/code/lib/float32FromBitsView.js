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
  let fround = Math.fround;
  let s = fround(e * t);
  let o = fround(i - s);
  let d = Math.floor(o - (r ? oneThirdBias : 0));
  let c = fround(fround(o - 0.5) - d);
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
  let dataView = new DataView(e.buffer, e.byteOffset, e.byteLength);
  if (dataView.getUint32(0, true) !== 1229803569) throw new Error("invalid IMP1 magic");
  let uint32 = dataView.getUint32(4, true);
  let uint322 = dataView.getUint32(8, true);
  let uint323 = dataView.getUint32(12, true);
  if (uint322 !== 80) throw new Error(`unsupported IMP1 header size ${uint322}`);
  let d = uint322 + uint323 * 20;
  if (uint32 !== d || uint32 > e.byteLength)
    throw new Error(`inconsistent IMP1 size: header declares ${uint32}, commands require ${d}`);
  let c = {
    magic: "IMP1",
    totalBytes: uint32,
    headerBytes: uint322,
    commandCount: uint323,
    userId: dataView.getUint32(16, true),
    normalizationFactor: dataView.getFloat32(20, true),
    normalizedEm: dataView.getFloat32(24, true),
    pathType: dataView.getUint32(28, true),
    strokeWidth: dataView.getFloat32(32, true),
    referenceX: dataView.getFloat32(36, true),
    referenceY: dataView.getFloat32(40, true),
    bounds: {
      xMin: dataView.getFloat32(44, true),
      yMin: dataView.getFloat32(48, true),
      xMax: dataView.getFloat32(52, true),
      yMax: dataView.getFloat32(56, true),
    },
    encodedSaz: [
      dataView.getUint32(60, true),
      dataView.getUint32(64, true),
      dataView.getUint32(68, true),
      dataView.getUint32(72, true),
    ],
    sazMask: dataView.getUint32(76, true),
    commands: [],
  };
  if (c.pathType !== 0 && c.pathType !== 1) throw new Error(`unsupported IMP1 path type ${c.pathType}`);
  for (let i = 0; i < uint323; i++) {
    let l = uint322 + i * 20;
    let uint32 = dataView.getUint32(l, true);
    if (uint32 > 2) throw new Error(`unsupported IMP1 opcode ${uint32}`);
    c.commands.push({
      opcode: uint32,
      type: ["move", "line", "quadratic"][uint32],
      x: dataView.getFloat32(l + 4, true),
      y: dataView.getFloat32(l + 8, true),
      controlX: dataView.getFloat32(l + 12, true),
      controlY: dataView.getFloat32(l + 16, true),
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
  let map = new Map();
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
    map.set(t.codepoint, { ...t, imp1: r, renders: a });
  }
  return { schemaVersion: i.schemaVersion, runtime: i.runtime, fontSha256: i.fontSha256, glyphs: map, source: i };
}
__name(prepareAir32NativeProfile, "prepareAir32NativeProfile");
function decodeBase64(i) {
  if (typeof globalThis.atob == "function") {
    let e = globalThis.atob(i);
    let uint8Array = new Uint8Array(e.length);
    for (let i = 0; i < e.length; i++) uint8Array[i] = e.charCodeAt(i);
    return uint8Array;
  }
  throw new Error("a standards-compatible atob implementation is required");
}
__name(decodeBase64, "decodeBase64");
