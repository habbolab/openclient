var oneThirdBias = 1 / 3;
var fiveThirdsBias = 5 / 3;
var alignmentZoneScaleThreshold = 0.800000011920929;
var oneSixthBias = 0.1666666716337204;
function deriveAir32AdvancedPixelSetup(i, e) {
  if (
    !i ||
    !Number.isFinite(i.normalizedEm) ||
    !Number.isFinite(i.normalizationFactor) ||
    !Number.isFinite(i.referenceX) ||
    !Number.isFinite(i.referenceY)
  )
    throw new TypeError("imp1 must contain the parsed native ADF attributes");
  if (i.pathType !== 0 || ((i.sazMask ?? 0) & -4) !== 0)
    throw new RangeError("the exact setup currently covers filled glyphs");
  let t = Math.fround(finitePositive(e?.pointSize, "pointSize"));
  let dpi = e?.dpi ?? 72;
  if (!Number.isSafeInteger(dpi) || dpi <= 0) throw new RangeError("dpi must be a positive integer");
  let a = Math.fround(e?.scaleX ?? 1);
  let s = Math.fround(e?.scaleY ?? 1);
  if (a !== 1 || s !== 1) throw new RangeError("only an identity display scale is currently exact");
  let fittedPenX = e?.fittedPenX;
  let fittedPenY = e?.fittedPenY;
  if (!Number.isFinite(fittedPenX) || !Number.isFinite(fittedPenY))
    throw new TypeError("fittedPenX and fittedPenY must be finite");
  let fround = Math.fround;
  let f = dpi === 72 ? t : fround((t * dpi) / 72);
  let l = fround(f / i.normalizedEm);
  let b = decodeStandardAlignmentZones(i);
  let _ = e?.gridFitType === "subpixel" ? 3 : 1;
  let u = fitStandardAlignmentZoneScale(l, i.normalizedEm, b.xSpan, 0.5, _);
  let p = fitStandardAlignmentZoneScale(l, i.normalizedEm, b.ySpan, alignmentZoneScaleThreshold);
  let m =
    (b.mask & 1) === 0
      ? { ...setupAxis(fround(fittedPenX), u, i.referenceX, true), residual: 0, zoneCoordinate: null }
      : setupStandardAlignmentZoneAxis({
          pen: fround(fittedPenX),
          scale: u,
          normalizedEm: i.normalizedEm,
          reference: i.referenceX,
          emCoordinate: b.xCoordinate,
          gridSize: _,
          lcd: true,
        });
  let v =
    (b.mask & 2) === 0
      ? { ...setupAxis(fround(fittedPenY), p, i.referenceY, false), residual: 0, zoneCoordinate: null }
      : setupStandardAlignmentZoneAxis({
          pen: fround(fittedPenY),
          scale: p,
          normalizedEm: i.normalizedEm,
          reference: i.referenceY,
          emCoordinate: b.yCoordinate,
          lcd: false,
        });
  let w = Math.trunc(u + fiveThirdsBias);
  let I = Math.trunc(p + 1);
  if (w < 1 || I < 1 || w > 65535 || I > 65535)
    throw new RangeError("derived native glyph image is outside uint16 bounds");
  let C = fround(l * i.normalizationFactor);
  let W = fround(u * i.normalizationFactor);
  let T = fround(p * i.normalizationFactor);
  let k = Object.freeze([u, 0, m.translation, 0, p, v.translation, 0, 0, 1]);
  let uint32Array = new Uint32Array([
    3,
    0,
    0,
    float32Bits(i.referenceX),
    float32Bits(i.referenceY),
    float32Bits(u),
    float32Bits(p),
    float32Bits(l),
    float32Bits(C),
    float32Bits(C),
    float32Bits(W),
    float32Bits(T),
  ]);
  return {
    pointSize: t,
    horizontalGrid: _,
    dpi,
    pixelSize: f,
    fittedPenX: fround(fittedPenX),
    fittedPenY: fround(fittedPenY),
    scale: l,
    scaleX: u,
    scaleY: p,
    normalizedScaleX: W,
    normalizedScaleY: T,
    residualX: m.residual,
    residualY: v.residual,
    standardAlignmentZones: b,
    matrix: k,
    matrixBits: k.map(float32Bits),
    width: w,
    height: I,
    rowStride: w * 4,
    imageType: 1,
    lcdPhase: 1,
    offsetX: m.offset,
    offsetY: v.offset,
    originX: m.offset,
    originY: -(I + v.offset),
    normalizedPixelScale: C,
    nativeKeyWords: uint32Array,
  };
}
__name(deriveAir32AdvancedPixelSetup, "deriveAir32AdvancedPixelSetup");
function deriveAir32AdvancedRetainedSetup(i, e) {
  let t = deriveAir32AdvancedPixelSetup(i, e);
  let r =
    (t.standardAlignmentZones.mask & 1) === 0
      ? setupAxis(Math.fround(e.fittedPenX), t.scaleX, i.referenceX, false)
      : setupStandardAlignmentZoneAxis({
          pen: Math.fround(e.fittedPenX),
          scale: t.scaleX,
          normalizedEm: i.normalizedEm,
          reference: i.referenceX,
          emCoordinate: t.standardAlignmentZones.xCoordinate,
          gridSize: t.horizontalGrid,
          lcd: false,
        });
  let a = Math.trunc(t.scaleX + 1);
  if (a < 1 || a > 65535) throw new RangeError("derived retained glyph image is outside uint16 bounds");
  let s = Object.freeze([t.scaleX, 0, r.translation, 0, t.scaleY, t.matrix[5], 0, 0, 1]);
  return {
    ...t,
    matrix: s,
    matrixBits: s.map(float32Bits),
    width: a,
    rowStride: a,
    imageType: 0,
    lcdPhase: 0,
    offsetX: r.offset,
    originX: r.offset,
    residualX: r.residual ?? 0,
  };
}
__name(deriveAir32AdvancedRetainedSetup, "deriveAir32AdvancedRetainedSetup");
function decodeStandardAlignmentZones(i) {
  if (!Array.isArray(i?.encodedSaz) || i.encodedSaz.length !== 4)
    throw new TypeError("imp1 must contain four encoded SAZ words");
  let e = i.encodedSaz.map(float32FromBits);
  let sazMask = i.sazMask ?? 0;
  return Object.freeze({
    mask: sazMask,
    xCoordinate: (sazMask & 1) === 0 ? 0 : e[0],
    yCoordinate: (sazMask & 2) === 0 ? 0 : e[1],
    xSpan: (sazMask & 1) === 0 ? 0 : e[2],
    ySpan: (sazMask & 2) === 0 ? 0 : e[3],
  });
}
__name(decodeStandardAlignmentZones, "decodeStandardAlignmentZones");
function fitStandardAlignmentZoneScale(i, e, t, r, a = 1) {
  let fround = Math.fround;
  if (t === 0) return fround(i);
  let o = fround(e * t);
  let d = fround(fround(i) * o);
  let c = r === 0.5 ? roundTiesEven(d * a) / a : Math.trunc(d + r);
  return c <= 0 ? fround(i) : fround(fround(i) * (c / d));
}
__name(fitStandardAlignmentZoneScale, "fitStandardAlignmentZoneScale");
function setupStandardAlignmentZoneAxis({
  pen: i,
  scale: e,
  normalizedEm: t,
  reference: r,
  emCoordinate: a,
  gridSize: s = 1,
  lcd: o,
}) {
  let fround = Math.fround;
  let c = fround(r + t * a);
  let f = fround(e * r);
  let l = fround(fround(i - f) - 0.5);
  let b = fround(l + e * c);
  let _ = fround((Math.floor(b * s) + 0.5) / s - b);
  let u = fround(l + _);
  let p = Math.floor(u + (o ? oneSixthBias : 0.5));
  let m = fround(u - p);
  return {
    scaledReference: f,
    biasedPen: fround(u + 0.5),
    centeredPen: u,
    centeredAnchor: b,
    zoneCoordinate: c,
    residual: _,
    offset: p,
    translation: m,
  };
}
__name(setupStandardAlignmentZoneAxis, "setupStandardAlignmentZoneAxis");
