var float32FromBitsView = new DataView(new ArrayBuffer(4));
function float32FromBits(bits) {
  float32FromBitsView.setUint32(0, bits >>> 0, true);
  return float32FromBitsView.getFloat32(0, true);
}
__name(float32FromBits, "float32FromBits");
function air32GlyphRasterKey(glyphId, raster, extra = []) {
  if (!Number.isSafeInteger(glyphId)) throw new TypeError("glyphId must be a safe integer");
  return [glyphId, ...raster.matrixBits, raster.width, raster.height, ...extra].join(":");
}
__name(air32GlyphRasterKey, "air32GlyphRasterKey");
function setupAxis(pen, reference, scale, applyBias) {
  let fround = Math.fround;
  let scaledReference = fround(reference * scale);
  let biasedPen = fround(pen - scaledReference);
  let offset = Math.floor(biasedPen - (applyBias ? oneThirdBias : 0));
  let translation = fround(fround(biasedPen - 0.5) - offset);
  return { scaledReference, biasedPen, offset, translation };
}
__name(setupAxis, "setupAxis");
function finitePositive(value, label) {
  if (!Number.isFinite(value) || value <= 0) throw new RangeError(`${label} must be positive and finite`);
  return value;
}
__name(finitePositive, "finitePositive");
function parseImp1(data) {
  let bytes = asUint8Array(data);
  if (bytes.byteLength < 80) throw new RangeError("IMP1 block is shorter than its 0x50-byte header");
  let dataView = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (dataView.getUint32(0, true) !== 1229803569) throw new Error("invalid IMP1 magic");
  let uint32 = dataView.getUint32(4, true);
  let uint322 = dataView.getUint32(8, true);
  let uint323 = dataView.getUint32(12, true);
  if (uint322 !== 80) throw new Error(`unsupported IMP1 header size ${uint322}`);
  let expectedBytes = uint322 + uint323 * 20;
  if (uint32 !== expectedBytes || uint32 > bytes.byteLength)
    throw new Error(`inconsistent IMP1 size: header declares ${uint32}, commands require ${expectedBytes}`);
  let imp1 = {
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
  if (imp1.pathType !== 0 && imp1.pathType !== 1) throw new Error(`unsupported IMP1 path type ${imp1.pathType}`);
  for (let i = 0; i < uint323; i++) {
    let commandOffset = uint322 + i * 20;
    let uint32 = dataView.getUint32(commandOffset, true);
    if (uint32 > 2) throw new Error(`unsupported IMP1 opcode ${uint32}`);
    imp1.commands.push({
      opcode: uint32,
      type: ["move", "line", "quadratic"][uint32],
      x: dataView.getFloat32(commandOffset + 4, true),
      y: dataView.getFloat32(commandOffset + 8, true),
      controlX: dataView.getFloat32(commandOffset + 12, true),
      controlY: dataView.getFloat32(commandOffset + 16, true),
    });
  }
  return imp1;
}
__name(parseImp1, "parseImp1");
function asUint8Array(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  throw new TypeError("IMP1 input must be an ArrayBuffer or typed array");
}
__name(asUint8Array, "asUint8Array");
function prepareAir32NativeProfile(profile) {
  if (!profile || !Array.isArray(profile.glyphs)) throw new TypeError("native profile must contain a glyphs array");
  let map = new Map();
  for (let glyph of profile.glyphs) {
    if (!Number.isSafeInteger(glyph.codepoint) || typeof glyph.imp1Base64 != "string")
      throw new TypeError("native glyph records require codepoint and imp1Base64");
    let imp1 = parseImp1(decodeBase64(glyph.imp1Base64));
    if (imp1.userId !== glyph.codepoint)
      throw new Error(`IMP1 user id does not match U+${glyph.codepoint.toString(16)}`);
    let renders = (glyph.renders ?? []).map((render) => {
      let rawImage = render.rawImageBase64 ? decodeBase64(render.rawImageBase64) : null;
      if (rawImage && rawImage.length !== render.rowStride * render.imageHeight)
        throw new Error(`raw mapper image has an invalid size for U+${glyph.codepoint.toString(16)}`);
      return { ...render, rawImage };
    });
    map.set(glyph.codepoint, { ...glyph, imp1, renders });
  }
  return {
    schemaVersion: profile.schemaVersion,
    runtime: profile.runtime,
    fontSha256: profile.fontSha256,
    glyphs: map,
    source: profile,
  };
}
__name(prepareAir32NativeProfile, "prepareAir32NativeProfile");
function decodeBase64(base64) {
  if (typeof globalThis.atob == "function") {
    let binary = globalThis.atob(base64);
    let uint8Array = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) uint8Array[i] = binary.charCodeAt(i);
    return uint8Array;
  }
  throw new Error("a standards-compatible atob implementation is required");
}
__name(decodeBase64, "decodeBase64");
