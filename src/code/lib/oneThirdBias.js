var oneThirdBias = 1 / 3;
var fiveThirdsBias = 5 / 3;
var alignmentZoneScaleThreshold = 0.800000011920929;
var oneSixthBias = 0.1666666716337204;
function deriveAir32AdvancedPixelSetup(imp1, options) {
  if (
    !imp1 ||
    !Number.isFinite(imp1.normalizedEm) ||
    !Number.isFinite(imp1.normalizationFactor) ||
    !Number.isFinite(imp1.referenceX) ||
    !Number.isFinite(imp1.referenceY)
  )
    throw new TypeError("imp1 must contain the parsed native ADF attributes");
  if (imp1.pathType !== 0 || ((imp1.sazMask ?? 0) & -4) !== 0)
    throw new RangeError("the exact setup currently covers filled glyphs");
  let pointSize = Math.fround(finitePositive(options?.pointSize, "pointSize"));
  let dpi = options?.dpi ?? 72;
  if (!Number.isSafeInteger(dpi) || dpi <= 0) throw new RangeError("dpi must be a positive integer");
  let scaleXOption = Math.fround(options?.scaleX ?? 1);
  let scaleYOption = Math.fround(options?.scaleY ?? 1);
  if (scaleXOption !== 1 || scaleYOption !== 1)
    throw new RangeError("only an identity display scale is currently exact");
  let fittedPenX = options?.fittedPenX;
  let fittedPenY = options?.fittedPenY;
  if (!Number.isFinite(fittedPenX) || !Number.isFinite(fittedPenY))
    throw new TypeError("fittedPenX and fittedPenY must be finite");
  let fround = Math.fround;
  let pixelSize = dpi === 72 ? pointSize : fround((pointSize * dpi) / 72);
  let scale = fround(pixelSize / imp1.normalizedEm);
  let zones = decodeStandardAlignmentZones(imp1);
  let horizontalGrid = options?.gridFitType === "subpixel" ? 3 : 1;
  let scaleX = fitStandardAlignmentZoneScale(scale, imp1.normalizedEm, zones.xSpan, 0.5, horizontalGrid);
  let scaleY = fitStandardAlignmentZoneScale(scale, imp1.normalizedEm, zones.ySpan, alignmentZoneScaleThreshold);
  let axisX =
    (zones.mask & 1) === 0
      ? { ...setupAxis(fround(fittedPenX), scaleX, imp1.referenceX, true), residual: 0, zoneCoordinate: null }
      : setupStandardAlignmentZoneAxis({
          pen: fround(fittedPenX),
          scale: scaleX,
          normalizedEm: imp1.normalizedEm,
          reference: imp1.referenceX,
          emCoordinate: zones.xCoordinate,
          gridSize: horizontalGrid,
          lcd: true,
        });
  let axisY =
    (zones.mask & 2) === 0
      ? { ...setupAxis(fround(fittedPenY), scaleY, imp1.referenceY, false), residual: 0, zoneCoordinate: null }
      : setupStandardAlignmentZoneAxis({
          pen: fround(fittedPenY),
          scale: scaleY,
          normalizedEm: imp1.normalizedEm,
          reference: imp1.referenceY,
          emCoordinate: zones.yCoordinate,
          lcd: false,
        });
  let width = Math.trunc(scaleX + fiveThirdsBias);
  let height = Math.trunc(scaleY + 1);
  if (width < 1 || height < 1 || width > 65535 || height > 65535)
    throw new RangeError("derived native glyph image is outside uint16 bounds");
  let normalizedPixelScale = fround(scale * imp1.normalizationFactor);
  let normalizedScaleX = fround(scaleX * imp1.normalizationFactor);
  let normalizedScaleY = fround(scaleY * imp1.normalizationFactor);
  let matrix = Object.freeze([scaleX, 0, axisX.translation, 0, scaleY, axisY.translation, 0, 0, 1]);
  let uint32Array = new Uint32Array([
    3,
    0,
    0,
    float32Bits(imp1.referenceX),
    float32Bits(imp1.referenceY),
    float32Bits(scaleX),
    float32Bits(scaleY),
    float32Bits(scale),
    float32Bits(normalizedPixelScale),
    float32Bits(normalizedPixelScale),
    float32Bits(normalizedScaleX),
    float32Bits(normalizedScaleY),
  ]);
  return {
    pointSize,
    horizontalGrid,
    dpi,
    pixelSize,
    fittedPenX: fround(fittedPenX),
    fittedPenY: fround(fittedPenY),
    scale,
    scaleX,
    scaleY,
    normalizedScaleX,
    normalizedScaleY,
    residualX: axisX.residual,
    residualY: axisY.residual,
    standardAlignmentZones: zones,
    matrix,
    matrixBits: matrix.map(float32Bits),
    width,
    height,
    rowStride: width * 4,
    imageType: 1,
    lcdPhase: 1,
    offsetX: axisX.offset,
    offsetY: axisY.offset,
    originX: axisX.offset,
    originY: -(height + axisY.offset),
    normalizedPixelScale,
    nativeKeyWords: uint32Array,
  };
}
__name(deriveAir32AdvancedPixelSetup, "deriveAir32AdvancedPixelSetup");
function deriveAir32AdvancedRetainedSetup(imp1, options) {
  let setup = deriveAir32AdvancedPixelSetup(imp1, options);
  let axisX =
    (setup.standardAlignmentZones.mask & 1) === 0
      ? setupAxis(Math.fround(options.fittedPenX), setup.scaleX, imp1.referenceX, false)
      : setupStandardAlignmentZoneAxis({
          pen: Math.fround(options.fittedPenX),
          scale: setup.scaleX,
          normalizedEm: imp1.normalizedEm,
          reference: imp1.referenceX,
          emCoordinate: setup.standardAlignmentZones.xCoordinate,
          gridSize: setup.horizontalGrid,
          lcd: false,
        });
  let width = Math.trunc(setup.scaleX + 1);
  if (width < 1 || width > 65535) throw new RangeError("derived retained glyph image is outside uint16 bounds");
  let matrix = Object.freeze([setup.scaleX, 0, axisX.translation, 0, setup.scaleY, setup.matrix[5], 0, 0, 1]);
  return {
    ...setup,
    matrix,
    matrixBits: matrix.map(float32Bits),
    width,
    rowStride: width,
    imageType: 0,
    lcdPhase: 0,
    offsetX: axisX.offset,
    originX: axisX.offset,
    residualX: axisX.residual ?? 0,
  };
}
__name(deriveAir32AdvancedRetainedSetup, "deriveAir32AdvancedRetainedSetup");
function decodeStandardAlignmentZones(imp1) {
  if (!Array.isArray(imp1?.encodedSaz) || imp1.encodedSaz.length !== 4)
    throw new TypeError("imp1 must contain four encoded SAZ words");
  let zoneValues = imp1.encodedSaz.map(float32FromBits);
  let sazMask = imp1.sazMask ?? 0;
  return Object.freeze({
    mask: sazMask,
    xCoordinate: (sazMask & 1) === 0 ? 0 : zoneValues[0],
    yCoordinate: (sazMask & 2) === 0 ? 0 : zoneValues[1],
    xSpan: (sazMask & 1) === 0 ? 0 : zoneValues[2],
    ySpan: (sazMask & 2) === 0 ? 0 : zoneValues[3],
  });
}
__name(decodeStandardAlignmentZones, "decodeStandardAlignmentZones");
function fitStandardAlignmentZoneScale(scale, normalizedEm, span, threshold, gridSize = 1) {
  let fround = Math.fround;
  if (span === 0) return fround(scale);
  let emSpan = fround(normalizedEm * span);
  let pixelSpan = fround(fround(scale) * emSpan);
  let fittedSpan =
    threshold === 0.5 ? roundTiesEven(pixelSpan * gridSize) / gridSize : Math.trunc(pixelSpan + threshold);
  return fittedSpan <= 0 ? fround(scale) : fround(fround(scale) * (fittedSpan / pixelSpan));
}
__name(fitStandardAlignmentZoneScale, "fitStandardAlignmentZoneScale");
function setupStandardAlignmentZoneAxis({
  pen,
  scale,
  normalizedEm,
  reference,
  emCoordinate,
  gridSize: gridSize = 1,
  lcd,
}) {
  let fround = Math.fround;
  let zoneCoordinate = fround(reference + normalizedEm * emCoordinate);
  let scaledReference = fround(scale * reference);
  let shiftedPen = fround(fround(pen - scaledReference) - 0.5);
  let centeredAnchor = fround(shiftedPen + scale * zoneCoordinate);
  let residual = fround((Math.floor(centeredAnchor * gridSize) + 0.5) / gridSize - centeredAnchor);
  let centeredPen = fround(shiftedPen + residual);
  let offset = Math.floor(centeredPen + (lcd ? oneSixthBias : 0.5));
  let translation = fround(centeredPen - offset);
  return {
    scaledReference,
    biasedPen: fround(centeredPen + 0.5),
    centeredPen,
    centeredAnchor,
    zoneCoordinate,
    residual,
    offset,
    translation,
  };
}
__name(setupStandardAlignmentZoneAxis, "setupStandardAlignmentZoneAxis");
