function layoutNativeText(font, text, size, useKerning = true, letterSpacing = 0, align = "left") {
  if (!Number.isSafeInteger(size) || size <= 0)
    throw new RangeError("the exact native layout currently requires integer size");
  if (typeof useKerning != "boolean") throw new TypeError("useKerning must be boolean");
  if (align !== "left") return layoutNominalNativeText(font, text, size, useKerning, letterSpacing);
  if (font.swfFont.alignmentZones != null) return layoutZonedNativeText(font, text, size, useKerning, letterSpacing);
  if (letterSpacing !== 0) throw new RangeError("native letterSpacing requires compiler-zoned fonts");
  let { emSquare } = font.swfFont;
  let penUnits = 0;
  let previousCodepoint = null;
  let placements = [];
  for (let stringIndex = 0; stringIndex < text.length; stringIndex++) {
    let codepoint = text.charCodeAt(stringIndex);
    let glyph = font.swfGlyphs.get(codepoint);
    if (!glyph || glyph.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${codepoint.toString(16).padStart(4, "0")}`);
    if (useKerning && previousCodepoint !== null) {
      penUnits += font.kerning.get(`${previousCodepoint},${codepoint}`) ?? 0;
    }
    let scaledPen = penUnits * size;
    assertSafeRun(scaledPen);
    let wholePen = Math.floor(scaledPen / emSquare);
    let remainder = scaledPen - wholePen * emSquare;
    let roundedPhase = roundRationalTiesEven(remainder * 8, emSquare);
    let phaseIndex = roundedPhase & 7;
    let anchorX = wholePen + (roundedPhase >= 4 ? 1 : 0);
    placements.push({
      codepoint,
      stringIndex,
      penUnits,
      penX: scaledPen / emSquare,
      phaseIndex,
      roundedPhase,
      anchorX,
      maskPenX: wholePen + roundedPhase / 8,
      hasInk: swfGlyphHasInk(font, glyph, codepoint),
    });
    penUnits += glyph.advance;
    previousCodepoint = codepoint;
  }
  let totalScaledPen = penUnits * size;
  assertSafeRun(totalScaledPen);
  let rawTextWidth = totalScaledPen / emSquare;
  let textWidth = Math.floor((totalScaledPen * 20) / emSquare) / 20;
  return { placements, rawTextWidth, textWidth, fieldWidth: textWidth + 4 };
}
__name(layoutNativeText, "layoutNativeText");
function layoutNominalNativeText(font, text, size, useKerning, letterSpacing) {
  letterSpacing = roundTiesEven(finiteNumber(letterSpacing, "letterSpacing") * 20) / 20;
  let pen = 0;
  let advanceTwips = 0;
  let placements = [];
  for (let stringIndex = 0; stringIndex < text.length; stringIndex++) {
    let codepoint = text.charCodeAt(stringIndex);
    let glyph = font.swfGlyphs.get(codepoint);
    if (!glyph || glyph.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${codepoint.toString(16).padStart(4, "0")}`);
    let roundedPen = roundToQuarterPixel(pen);
    let wholePen = Math.floor(roundedPen);
    let roundedPhase = roundTiesEven((roundedPen - wholePen) * 8);
    placements.push({
      codepoint,
      stringIndex,
      penX: Math.floor(pen * 20) / 20,
      phaseIndex: roundedPhase & 7,
      roundedPhase,
      anchorX: wholePen + (roundedPhase >= 4 ? 1 : 0),
      maskPenX: roundedPen,
      hasInk: swfGlyphHasInk(font, glyph, codepoint),
    });
    let advance = glyph.advance;
    if (useKerning && stringIndex + 1 < text.length) {
      advance += font.kerning.get(`${codepoint},${text.charCodeAt(stringIndex + 1)}`) ?? 0;
    }
    let scaledAdvance = (advance * size) / font.swfFont.emSquare + letterSpacing;
    pen += scaledAdvance;
    advanceTwips += Math.floor(scaledAdvance * 20);
  }
  let textWidth = advanceTwips / 20;
  return { placements, rawTextWidth: pen, textWidth, fieldWidth: textWidth + 4 };
}
__name(layoutNominalNativeText, "layoutNominalNativeText");
function layoutZonedNativeText(font, text, size, useKerning = true, letterSpacing = 0) {
  if (!Number.isSafeInteger(size) || size <= 0)
    throw new RangeError("the exact native layout currently requires integer size");
  if (typeof useKerning != "boolean") throw new TypeError("useKerning must be boolean");
  letterSpacing = roundTiesEven(finiteNumber(letterSpacing, "letterSpacing") * 20) / 20;
  let advanceCache = glyphAdvanceCache.get(font);
  if (!advanceCache) {
    advanceCache = new Map();
    glyphAdvanceCache.set(font, advanceCache);
  }
  let pen = 0;
  let placements = [];
  for (let stringIndex = 0; stringIndex < text.length; stringIndex++) {
    let codepoint = text.charCodeAt(stringIndex);
    let glyph = font.swfGlyphs.get(codepoint);
    if (!glyph || glyph.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${codepoint.toString(16).padStart(4, "0")}`);
    let wholePen = Math.floor(pen);
    let roundedPhase = roundTiesEven((pen - wholePen) * 8);
    let phaseIndex = roundedPhase & 7;
    let maskPenX = wholePen + roundedPhase / 8;
    let anchorX = wholePen + (roundedPhase >= 4 ? 1 : 0);
    let hasInk = swfGlyphHasInk(font, glyph, codepoint);
    placements.push({ codepoint, stringIndex, penX: pen, phaseIndex, roundedPhase, anchorX, maskPenX, hasInk });
    let scale = size / 1024;
    let residualX = 0;
    if (hasInk) {
      let cacheKey = `${codepoint}:${size}:${maskPenX}`;
      let cachedSetup = advanceCache.get(cacheKey);
      if (cachedSetup) advanceCache.delete(cacheKey);
      else {
        let nativeGlyph = requireNativeGlyph(font, codepoint);
        let pixelSetup = deriveAir32AdvancedPixelSetup(nativeGlyph.imp1, {
          pointSize: size,
          fittedPenX: maskPenX + 0.5,
          fittedPenY: 0,
        });
        cachedSetup = [pixelSetup.normalizedScaleX, pixelSetup.residualX];
      }
      advanceCache.set(cacheKey, cachedSetup);
      if (advanceCache.size > maxAdvanceCacheEntries) {
        advanceCache.delete(advanceCache.keys().next().value);
      }
      scale = cachedSetup[0];
      residualX = cachedSetup[1];
    }
    let advanceUnits = glyph.advance;
    if (useKerning && stringIndex + 1 < text.length) {
      let nextCodepoint = text.charCodeAt(stringIndex + 1);
      advanceUnits += font.kerning.get(`${codepoint},${nextCodepoint}`) ?? 0;
    }
    pen += (advanceUnits / 20) * scale + residualX + letterSpacing;
  }
  let rawTextWidth = pen;
  let textWidth = Math.floor(rawTextWidth * 20) / 20;
  return { placements, rawTextWidth, textWidth, fieldWidth: textWidth + 4 };
}
__name(layoutZonedNativeText, "layoutZonedNativeText");
