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
  let r = e?.dpi ?? 72;
  if (!Number.isSafeInteger(r) || r <= 0) throw new RangeError("dpi must be a positive integer");
  let a = Math.fround(e?.scaleX ?? 1);
  let s = Math.fround(e?.scaleY ?? 1);
  if (a !== 1 || s !== 1) throw new RangeError("only an identity display scale is currently exact");
  let o = e?.fittedPenX;
  let d = e?.fittedPenY;
  if (!Number.isFinite(o) || !Number.isFinite(d)) throw new TypeError("fittedPenX and fittedPenY must be finite");
  let c = Math.fround;
  let f = r === 72 ? t : c((t * r) / 72);
  let l = c(f / i.normalizedEm);
  let b = decodeStandardAlignmentZones(i);
  let _ = e?.gridFitType === "subpixel" ? 3 : 1;
  let u = fitStandardAlignmentZoneScale(l, i.normalizedEm, b.xSpan, 0.5, _);
  let p = fitStandardAlignmentZoneScale(l, i.normalizedEm, b.ySpan, alignmentZoneScaleThreshold);
  let m =
    (b.mask & 1) === 0
      ? { ...setupAxis(c(o), u, i.referenceX, true), residual: 0, zoneCoordinate: null }
      : setupStandardAlignmentZoneAxis({
          pen: c(o),
          scale: u,
          normalizedEm: i.normalizedEm,
          reference: i.referenceX,
          emCoordinate: b.xCoordinate,
          gridSize: _,
          lcd: true,
        });
  let v =
    (b.mask & 2) === 0
      ? { ...setupAxis(c(d), p, i.referenceY, false), residual: 0, zoneCoordinate: null }
      : setupStandardAlignmentZoneAxis({
          pen: c(d),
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
  let C = c(l * i.normalizationFactor);
  let E = c(u * i.normalizationFactor);
  let R = c(p * i.normalizationFactor);
  let k = Object.freeze([u, 0, m.translation, 0, p, v.translation, 0, 0, 1]);
  let S = new Uint32Array([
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
    float32Bits(E),
    float32Bits(R),
  ]);
  return {
    pointSize: t,
    horizontalGrid: _,
    dpi: r,
    pixelSize: f,
    fittedPenX: c(o),
    fittedPenY: c(d),
    scale: l,
    scaleX: u,
    scaleY: p,
    normalizedScaleX: E,
    normalizedScaleY: R,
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
    nativeKeyWords: S,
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
  let t = i.sazMask ?? 0;
  return Object.freeze({
    mask: t,
    xCoordinate: (t & 1) === 0 ? 0 : e[0],
    yCoordinate: (t & 2) === 0 ? 0 : e[1],
    xSpan: (t & 1) === 0 ? 0 : e[2],
    ySpan: (t & 2) === 0 ? 0 : e[3],
  });
}
__name(decodeStandardAlignmentZones, "decodeStandardAlignmentZones");
function fitStandardAlignmentZoneScale(i, e, t, r, a = 1) {
  let s = Math.fround;
  if (t === 0) return s(i);
  let o = s(e * t);
  let d = s(s(i) * o);
  let c = r === 0.5 ? roundTiesEven(d * a) / a : Math.trunc(d + r);
  return c <= 0 ? s(i) : s(s(i) * (c / d));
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
  let d = Math.fround;
  let c = d(r + t * a);
  let f = d(e * r);
  let l = d(d(i - f) - 0.5);
  let b = d(l + e * c);
  let _ = d((Math.floor(b * s) + 0.5) / s - b);
  let u = d(l + _);
  let p = Math.floor(u + (o ? oneSixthBias : 0.5));
  let m = d(u - p);
  return {
    scaledReference: f,
    biasedPen: d(u + 0.5),
    centeredPen: u,
    centeredAnchor: b,
    zoneCoordinate: c,
    residual: _,
    offset: p,
    translation: m,
  };
}
__name(setupStandardAlignmentZoneAxis, "setupStandardAlignmentZoneAxis");
