var glyphAdvanceCache = new WeakMap();
function layoutNormalText(font, text, size, useKerning = true) {
  if (!Number.isSafeInteger(size) || size <= 0)
    throw new RangeError("the exact native layout currently requires integer size");
  if (typeof useKerning != "boolean") throw new TypeError("useKerning must be boolean");
  let { emSquare: swfFont } = font.swfFont;
  let penTwips = 0;
  let rawTextWidth = 0;
  let placements = [];
  for (let charIndex = 0; charIndex < text.length; charIndex++) {
    let codepoint = text.charCodeAt(charIndex);
    let glyph = font.swfGlyphs.get(codepoint);
    if (!glyph || glyph.advance == null)
      throw new RangeError(`DefineFont3 has no mapped glyph for U+${codepoint.toString(16).padStart(4, "0")}`);
    placements.push({
      codepoint,
      stringIndex: charIndex,
      penTwips,
      penX: penTwips / 20,
      maskPenX: roundToQuarterPixel(penTwips / 20),
      hasInk: swfGlyphHasInk(font, glyph, codepoint),
    });
    let advance = glyph.advance;
    if (useKerning && charIndex + 1 < text.length) {
      let nextCodepoint = text.charCodeAt(charIndex + 1);
      advance += font.kerning.get(`${codepoint},${nextCodepoint}`) ?? 0;
    }
    let advanceTwips = advance * size * 20;
    let scaledAdvance = advance * size;
    assertSafeRun(advanceTwips);
    assertSafeRun(scaledAdvance);
    penTwips += Math.floor(advanceTwips / swfFont);
    rawTextWidth += scaledAdvance;
    assertSafeRun(penTwips);
    assertSafeRun(rawTextWidth);
  }
  let textWidth = penTwips / 20;
  return { placements, rawTextWidth: rawTextWidth / swfFont, textWidth, fieldWidth: textWidth + 4 };
}
__name(layoutNormalText, "layoutNormalText");
function resolveOptions(options) {
  let antiAliasType = options.antiAliasType ?? defaultNormalTextOptions.antiAliasType;
  let gridFitType = options.gridFitType ?? defaultNormalTextOptions.gridFitType;
  if (
    !(antiAliasType === "normal"
      ? gridFitType === "none" || gridFitType === "pixel" || gridFitType === "subpixel"
      : antiAliasType === "advanced" && gridFitType === "pixel")
  )
    throw new RangeError(
      `unsupported AIR mode ${antiAliasType} + ${gridFitType}; the native path supports advanced + pixel and line-only normal text`,
    );
  let letterSpacing = finiteNumber(options.letterSpacing ?? 0, "letterSpacing");
  if (antiAliasType === "normal" && letterSpacing !== 0)
    throw new RangeError("native letterSpacing requires advanced text");
  let size = options.size;
  if (!Number.isFinite(size)) throw new TypeError("configuration.size is required");
  let renderingPipeline = options.renderingPipeline ?? defaultNormalTextOptions.renderingPipeline;
  if (renderingPipeline !== "direct" && renderingPipeline !== "habbo-retained")
    throw new RangeError("renderingPipeline must be direct or habbo-retained");
  let stageQuality = options.stageQuality ?? defaultNormalTextOptions.stageQuality;
  if (stageQuality !== "high" && stageQuality !== "low") throw new RangeError("stageQuality must be high or low");
  let fontStyle = options.fontStyle ?? "normal";
  if (fontStyle !== "normal" && fontStyle !== "italic") throw new RangeError("fontStyle must be normal or italic");
  let kerning = options.kerning ?? defaultNormalTextOptions.kerning;
  if (typeof kerning != "boolean") throw new TypeError("kerning must be boolean");
  let textAlign = options.textAlign ?? "left";
  if (!["left", "center", "right"].includes(textAlign)) throw new RangeError("textAlign must be left, center or right");
  let padding = options.padding ?? defaultNormalTextOptions.padding;
  if (!Number.isSafeInteger(padding) || padding < 0) throw new RangeError("padding must be a non-negative integer");
  let color = normalizeTextColor(options.color ?? defaultNormalTextOptions.color, options.alpha);
  let colorTransform = options.colorTransform;
  let transformedGlyphColor;
  let transformedLineColor;
  if (colorTransform) {
    let clampByte = __name((value) => Math.max(0, Math.min(255, Math.trunc(value))), "clamp");
    transformedLineColor = [
      clampByte(color[0] * colorTransform.redMultiplier + colorTransform.redOffset),
      clampByte(color[1] * colorTransform.greenMultiplier + colorTransform.greenOffset),
      clampByte(color[2] * colorTransform.blueMultiplier + colorTransform.blueOffset),
      clampByte(color[3] * colorTransform.alphaMultiplier + colorTransform.alphaOffset),
    ];
    transformedGlyphColor = [...transformedLineColor];
    transformedGlyphColor[3] = quantizeAir32AlphaMultiplier(transformedLineColor[3] / 255);
  }
  if ((options.backgroundAlpha ?? 1) !== 1)
    throw new RangeError("native translucent backgrounds require an AIR grayscale alpha-mask plane");
  let background = normalizeOpaqueColor(options.background ?? defaultNormalTextOptions.background, "background");
  let textDecoration = options.textDecoration ?? null;
  if (textDecoration !== null && textDecoration !== "underline")
    throw new RangeError("textDecoration must be underline or null");
  let hasUnderline = textDecoration === "underline";
  let etching = resolveHabboEtching(options.etchingColor, options.etchingPosition);
  if ((hasUnderline || etching) && renderingPipeline !== "habbo-retained")
    throw new RangeError("textDecoration and etching require renderingPipeline=habbo-retained");
  if ((hasUnderline || etching) && antiAliasType !== "advanced")
    throw new RangeError("Habbo skin effects are currently exact for ADVANCED text only");
  return {
    antiAliasType,
    gridFitType,
    thickness: finiteNumber(options.thickness ?? 0, "thickness"),
    sharpness: finiteNumber(options.sharpness ?? 0, "sharpness"),
    kerning,
    textAlign,
    letterSpacing,
    stageQuality,
    fontStyle,
    renderingPipeline,
    size,
    padding,
    color,
    background,
    transformedGlyphColor,
    transformedLineColor,
    target: options.target,
    rasterCache: options.rasterCache,
    underline: hasUnderline,
    etching,
  };
}
__name(resolveOptions, "resolveOptions");
function resolveHabboEtching(color, position) {
  if (color == null) {
    if (position != null) throw new RangeError("etchingPosition requires etchingColor");
    return null;
  }
  let argb = normalizeArgbColor(color, "etchingColor");
  let alpha = argb >>> 24;
  if (alpha === 0) return null;
  let etchingPosition = position ?? "bottom";
  let offset = shadowDirectionOffsets[etchingPosition];
  if (!offset) throw new RangeError(`unsupported etchingPosition ${JSON.stringify(etchingPosition)}`);
  let red = (argb >>> 16) & 255;
  let green = (argb >>> 8) & 255;
  let blue = argb & 255;
  return {
    argb,
    position: etchingPosition,
    offset,
    glyphColor: [red, green, blue, quantizeAir32AlphaMultiplier(alpha / 255)],
    lineColor: [red, green, blue, alpha],
  };
}
__name(resolveHabboEtching, "resolveHabboEtching");
function resolveLineMetrics(font, size, isNormal = false, stageQuality = "high") {
  let ascent = floorToTwips((font.metrics.ascent * size) / font.emSquare);
  let descent = floorToTwips((font.metrics.descent * size) / font.emSquare);
  let textHeight = ascent + descent;
  return {
    size,
    ascent,
    descent,
    leading: 0,
    textHeight,
    fieldHeight: textHeight + 4,
    baseline: isNormal
      ? stageQuality === "low"
        ? roundTiesEven(ascent + 2)
        : roundToQuarterPixel(ascent + 2)
      : roundTiesEven(ascent + 2),
  };
}
__name(resolveLineMetrics, "resolveLineMetrics");
function rasterizeNormalRun(font, layout, metrics, options, width, height) {
  let uint16Array = new Uint16Array(width * height);
  let baselineY = options.padding + metrics.baseline;
  for (let placement of layout.placements) {
    if (!placement.hasInk) continue;
    let glyph = requireNativeGlyph(font, placement.codepoint);
    rasterizeAir32NormalImp1(glyph.imp1, {
      sampleMasks: uint16Array,
      width,
      height,
      originX: options.padding + 2 + placement.maskPenX,
      baselineY,
      size: metrics.size,
      emSquare: font.swfFont.emSquare,
    });
  }
  return uint16Array;
}
__name(rasterizeNormalRun, "rasterizeNormalRun");
function rasterizeLowNormalRun(font, layout, metrics, options, width, height) {
  let uint8Array = new Uint8Array(width * height);
  let baselineY = options.padding + metrics.baseline;
  for (let placement of layout.placements) {
    if (!placement.hasInk) continue;
    let glyph = requireNativeGlyph(font, placement.codepoint);
    rasterizeAirLowNormalImp1(glyph.imp1, {
      coverage: uint8Array,
      width,
      height,
      originX: options.padding + 2 + roundTiesEven(placement.penX),
      baselineY,
      size: metrics.size,
      emSquare: font.swfFont.emSquare,
    });
  }
  return uint8Array;
}
__name(rasterizeLowNormalRun, "rasterizeLowNormalRun");
function compositeNormalCoverage(coverage, pixels, color) {
  if (color[3] !== 255) throw new RangeError("exact AIR32 NORMAL compositing currently requires opaque text");
  for (let pixelIndex = 0; pixelIndex < coverage.length; pixelIndex++) {
    let sampleMask = coverage[pixelIndex];
    if (sampleMask === 0) continue;
    let density = normalSampleCountToDensity(normalSampleMaskCount(sampleMask));
    let offset = pixelIndex * 4;
    for (let j = 0; j < 3; j++) pixels[offset + j] = blendNormalOpaqueComponent(pixels[offset + j], color[j], density);
  }
}
__name(compositeNormalCoverage, "compositeNormalCoverage");
function compositeNormalRetainedCoverage(coverage, pixels, color) {
  if (color[3] !== 255) throw new RangeError("exact AIR32 NORMAL retained rendering requires opaque text");
  for (let pixelIndex = 0; pixelIndex < coverage.length; pixelIndex++) {
    let sampleMask = coverage[pixelIndex];
    if (sampleMask === 0) continue;
    let density = normalSampleCountToDensity(normalSampleMaskCount(sampleMask));
    setAir32NormalRetainedCoverage(pixels, pixelIndex * 4, color, density);
  }
}
__name(compositeNormalRetainedCoverage, "compositeNormalRetainedCoverage");
function compositeLowNormalCoverage(coverage, pixels, color) {
  requireOpaqueNormalForeground(color, "LOW NORMAL");
  for (let pixelIndex = 0; pixelIndex < coverage.length; pixelIndex++) {
    if (coverage[pixelIndex] === 0) continue;
    let offset = pixelIndex * 4;
    pixels[offset] = color[0];
    pixels[offset + 1] = color[1];
    pixels[offset + 2] = color[2];
  }
}
__name(compositeLowNormalCoverage, "compositeLowNormalCoverage");
function compositeLowNormalRetainedCoverage(coverage, pixels, color) {
  requireOpaqueNormalForeground(color, "LOW NORMAL retained");
  for (let pixelIndex = 0; pixelIndex < coverage.length; pixelIndex++)
    if (coverage[pixelIndex] !== 0) {
      setAir32NormalRetainedCoverage(pixels, pixelIndex * 4, color, 255);
    }
}
__name(compositeLowNormalRetainedCoverage, "compositeLowNormalRetainedCoverage");
function requireOpaqueNormalForeground(color, mode) {
  if (color[3] !== 255) throw new RangeError(`exact AIR ${mode} rendering requires opaque text`);
}
__name(requireOpaqueNormalForeground, "requireOpaqueNormalForeground");
function lowNormalItalicOverhang(size) {
  return Math.floor(size * 0.8) / 2;
}
__name(lowNormalItalicOverhang, "lowNormalItalicOverhang");
function air51AdvancedItalicOverhang(size) {
  let rawOverhang = size * Math.fround(0.28) + Math.fround(1.04);
  return Math.floor(rawOverhang * 20) / 20;
}
__name(air51AdvancedItalicOverhang, "air51AdvancedItalicOverhang");
function blendNormalOpaqueComponent(destination, source, density) {
  if (density === 255) return source;
  let delta = source - destination;
  let scaledDelta = (Math.abs(delta) * density) / 256;
  return destination + Math.sign(delta) * Math.ceil(scaledDelta);
}
__name(blendNormalOpaqueComponent, "blendNormalOpaqueComponent");
function requireNativeGlyph(font, codepoint) {
  let glyph = font.profile.glyphs.get(codepoint);
  if (!glyph)
    throw new RangeError(`native profile has no rendered IMP1 glyph for U+${codepoint.toString(16).padStart(4, "0")}`);
  return glyph;
}
__name(requireNativeGlyph, "requireNativeGlyph");
function swfGlyphHasInk(font, glyph, codepoint) {
  return (
    glyph.hasInk ??
    (font.profile.glyphs.has(codepoint) ||
      glyph.shape?.contours?.length > 0 ||
      glyph.bounds?.xMin !== glyph.bounds?.xMax ||
      glyph.bounds?.yMin !== glyph.bounds?.yMax)
  );
}
__name(swfGlyphHasInk, "swfGlyphHasInk");
function prepareOccurrence(glyph, placement, metrics, padding, textAlign) {
  let fittedPenX = padding + 2 + placement.maskPenX + 0.5;
  let fittedPenY = -(padding + metrics.baseline);
  return {
    setup: deriveAir32AdvancedPixelSetup(glyph.imp1, {
      pointSize: metrics.size,
      gridFitType: textAlign === "left" ? "pixel" : "subpixel",
      fittedPenX,
      fittedPenY,
    }),
    deviceAnchorX: padding + 2 + placement.anchorX,
    deviceAnchorY: padding + metrics.baseline,
  };
}
__name(prepareOccurrence, "prepareOccurrence");
function prepareRetainedOccurrence(glyph, placement, metrics, padding, textAlign) {
  let fittedPenX = padding + 2 + placement.maskPenX + 0.5;
  let fittedPenY = -(padding + metrics.baseline);
  return {
    setup: deriveAir32AdvancedRetainedSetup(glyph.imp1, {
      pointSize: metrics.size,
      gridFitType: textAlign === "left" ? "pixel" : "subpixel",
      fittedPenX,
      fittedPenY,
    }),
    deviceAnchorX: padding + 2 + placement.anchorX,
    deviceAnchorY: padding + metrics.baseline,
  };
}
__name(prepareRetainedOccurrence, "prepareRetainedOccurrence");
function rasterizeOccurrence(glyph, setup, cutoffs) {
  let fround = Math.fround;
  return {
    ...rasterizeAir32Imp1(glyph.imp1, {
      width: setup.width,
      height: setup.height,
      rowStride: setup.rowStride,
      matrix: setup.matrix,
      outsideCutoff: fround(cutoffs.outside),
      insideCutoff: fround(cutoffs.inside),
      useColorReduction: true,
      colorReductionAmount: 0.5,
    }),
    originX: setup.originX,
    originY: setup.originY,
    matrix: setup.matrix,
    setup,
  };
}
__name(rasterizeOccurrence, "rasterizeOccurrence");
function rasterizeRetainedOccurrence(nativeGlyph, setup, cutoffs) {
  let outsideCutoff = Math.fround(cutoffs.outside);
  let insideCutoff = Math.fround(cutoffs.inside);
  let lines = air32FlattenedPathToLines(air32TransformAndFlattenImp1(nativeGlyph.imp1, setup.matrix));
  let distances = rasterizeAir32GrayscaleAdfDistances(lines, {
    width: setup.width,
    height: setup.height,
    outsideCutoff,
    insideCutoff,
  });
  let uint8Array = new Uint8Array(distances.values.length);
  for (let i = 0; i < uint8Array.length; i++) {
    let distance = distances.values[i];
    uint8Array[i] =
      distance < outsideCutoff
        ? 0
        : distance >= insideCutoff || outsideCutoff === insideCutoff
          ? 255
          : Math.trunc((255 * (distance - outsideCutoff)) / (insideCutoff - outsideCutoff));
  }
  return {
    width: setup.width,
    height: setup.height,
    coverage: uint8Array,
    originX: setup.originX,
    originY: setup.originY,
  };
}
__name(rasterizeRetainedOccurrence, "rasterizeRetainedOccurrence");
function renderAdvancedRetainedPass(
  font,
  layout,
  metrics,
  options,
  width,
  height,
  pixels,
  cutoffs,
  color,
  offsetX,
  offsetY,
  underlineColor,
) {
  let premultipliedColor = premultiplyAir32Color(color);
  if (underlineColor) {
    compositeRetainedUnderline(
      pixels,
      width,
      height,
      options.padding + 2 + offsetX,
      options.padding + metrics.baseline + 1 + offsetY,
      font.swfFont.alignmentZones == null ? Math.floor(layout.rawTextWidth * 4) / 4 : Math.ceil(layout.rawTextWidth),
      underlineColor,
    );
  }
  for (let placement of layout.placements) {
    if (!placement.hasInk) continue;
    let rasterCache = options.rasterCache;
    let cacheKey = rasterCache
      ? JSON.stringify([
          placement.codepoint,
          metrics.size,
          metrics.baseline,
          options.padding,
          placement.maskPenX,
          options.textAlign,
          cutoffs.outside,
          cutoffs.inside,
        ])
      : null;
    let entry = rasterCache?.entries.get(cacheKey);
    if (entry) {
      rasterCache.entries.delete(cacheKey);
      rasterCache.entries.set(cacheKey, entry);
    } else {
      let nativeGlyph = requireNativeGlyph(font, placement.codepoint);
      let occurrence = prepareRetainedOccurrence(nativeGlyph, placement, metrics, options.padding, options.textAlign);
      let glyphCache = rasterCache ? glyphCoverageCache.get(font) : null;
      if (rasterCache && !glyphCache) {
        glyphCache = { entries: new Map(), bytes: 0 };
        glyphCoverageCache.set(font, glyphCache);
      }
      let glyphKey = glyphCache
        ? air32GlyphRasterKey(placement.codepoint, occurrence.setup, [
            Math.fround(cutoffs.outside),
            Math.fround(cutoffs.inside),
          ])
        : null;
      let coverage = glyphCache?.entries.get(glyphKey);
      if (coverage) {
        glyphCache.entries.delete(glyphKey);
        glyphCache.entries.set(glyphKey, coverage);
      } else {
        let raster = rasterizeRetainedOccurrence(nativeGlyph, occurrence.setup, cutoffs);
        coverage = { width: raster.width, height: raster.height, coverage: raster.coverage };
        if (glyphCache && coverage.coverage.byteLength <= 512 * 1024)
          for (
            glyphCache.entries.set(glyphKey, coverage), glyphCache.bytes += coverage.coverage.byteLength;
            glyphCache.entries.size > 4096 || glyphCache.bytes > 512 * 1024;
          ) {
            let [value, evictedCoverage] = glyphCache.entries.entries().next().value;
            glyphCache.entries.delete(value);
            glyphCache.bytes -= evictedCoverage.coverage.byteLength;
          }
      }
      entry = { ...coverage, originX: occurrence.setup.originX, originY: occurrence.setup.originY };
      if (rasterCache && entry.coverage.byteLength <= maxCoverageCacheBytes)
        for (
          rasterCache.entries.set(cacheKey, entry), rasterCache.bytes += entry.coverage.byteLength;
          rasterCache.entries.size > maxCoverageCacheEntries || rasterCache.bytes > maxCoverageCacheBytes;
        ) {
          let [value, evictedEntry] = rasterCache.entries.entries().next().value;
          rasterCache.entries.delete(value);
          rasterCache.bytes -= evictedEntry.coverage.byteLength;
        }
    }
    compositeRetainedNativeGlyph(
      entry,
      pixels,
      width,
      height,
      entry.originX + offsetX,
      entry.originY + offsetY,
      premultipliedColor,
    );
  }
}
__name(renderAdvancedRetainedPass, "renderAdvancedRetainedPass");
function compositeRetainedUnderline(pixels, width, height, startX, y, length, color) {
  if (y < 0 || y >= height || length <= 0) return;
  let wholeLength = Math.floor(length);
  for (let offset = 0; offset < wholeLength; offset++) {
    let x = startX + offset;
    if (x < 0 || x >= width) continue;
    let pixelOffset = (y * width + x) * 4;
    if (color[3] === 255) {
      pixels[pixelOffset] = color[0];
      pixels[pixelOffset + 1] = color[1];
      pixels[pixelOffset + 2] = color[2];
      pixels[pixelOffset + 3] = 255;
    } else {
      compositeAir32RetainedCoverage(pixels, pixelOffset, color, 255);
    }
  }
  let fraction = length - wholeLength;
  if (fraction <= 0) return;
  let fractionX = startX + wholeLength;
  if (fractionX < 0 || fractionX >= width) return;
  let fractionAlpha = Math.round(fraction * 256);
  compositeAir32RetainedCoverage(pixels, (y * width + fractionX) * 4, color, fractionAlpha);
}
__name(compositeRetainedUnderline, "compositeRetainedUnderline");
function glyphRunCacheKey(codepoint, phaseIndex, setup, cutoffs) {
  return [
    codepoint,
    phaseIndex,
    setup.horizontalGrid,
    ...setup.nativeKeyWords,
    float32Bits(Math.fround(cutoffs.outside)),
    float32Bits(Math.fround(cutoffs.inside)),
  ].join(":");
}
__name(glyphRunCacheKey, "glyphRunCacheKey");
function compositeNativeGlyph(glyph, pixels, width, height, x, y, color) {
  let premultipliedColor = premultiplyAir32Color(color);
  let alpha = premultipliedColor[3];
  for (let row = 0; row < glyph.height; row++) {
    let destY = y + row;
    if (destY < 0 || destY >= height) continue;
    let sourceRow = glyph.height - 1 - row;
    for (let j = 0; j < glyph.width; j++) {
      let destX = x + j;
      if (destX < 0 || destX >= width) continue;
      let sourceOffset = sourceRow * glyph.rowStride + j * 4;
      let mask = [glyph.pixels[sourceOffset + 2], glyph.pixels[sourceOffset + 1], glyph.pixels[sourceOffset]];
      if ((mask[0] | mask[1] | mask[2]) === 0) continue;
      let destOffset = (destY * width + destX) * 4;
      for (let k = 0; k < 3; k++)
        pixels[destOffset + k] = blendAir32Component(pixels[destOffset + k], premultipliedColor[k], alpha, mask[k]);
    }
  }
}
__name(compositeNativeGlyph, "compositeNativeGlyph");
function compositeRetainedNativeGlyph(glyph, pixels, width, height, x, y, color) {
  let [red, green, blue, alpha] = color;
  let startX = Math.max(0, -x);
  let endX = Math.min(glyph.width, width - x);
  let startY = Math.max(0, -y);
  let endY = Math.min(glyph.height, height - y);
  for (let row = startY; row < endY; row++) {
    let destY = y + row;
    let sourceIndex = (glyph.height - 1 - row) * glyph.width + startX;
    let pixelIndex = (destY * width + x + startX) * 4;
    for (let column = startX; column < endX; column++, sourceIndex++, pixelIndex += 4) {
      let coverage = glyph.coverage[sourceIndex];
      if (coverage === 0) continue;
      let destRed = pixels[pixelIndex];
      let destGreen = pixels[pixelIndex + 1];
      let destBlue = pixels[pixelIndex + 2];
      let destAlpha = pixels[pixelIndex + 3];
      pixels[pixelIndex] = destRed + (((red - ((destRed * alpha) >> 8)) * coverage) >> 8);
      pixels[pixelIndex + 1] = destGreen + (((green - ((destGreen * alpha) >> 8)) * coverage) >> 8);
      pixels[pixelIndex + 2] = destBlue + (((blue - ((destBlue * alpha) >> 8)) * coverage) >> 8);
      pixels[pixelIndex + 3] = destAlpha + (((alpha - ((destAlpha * alpha) >> 8)) * coverage) >> 8);
    }
  }
}
__name(compositeRetainedNativeGlyph, "compositeRetainedNativeGlyph");
function normalizeTextColor(color, alpha) {
  let rgba;
  if (Number.isSafeInteger(color) && color >= 0 && color <= 16777215)
    rgba = [color >>> 16, (color >>> 8) & 255, color & 255, 255];
  else if (
    (Array.isArray(color) || ArrayBuffer.isView(color)) &&
    color.length === 4 &&
    [...color].every((channel) => Number.isInteger(channel) && channel >= 0 && channel <= 255)
  )
    rgba = [...color];
  else throw new RangeError("color must be a 24-bit integer or RGBA bytes");
  if (alpha !== void 0) {
    if (!Number.isFinite(alpha) || alpha < 0 || alpha > 1) throw new RangeError("alpha must be from 0 through 1");
    rgba[3] = quantizeAir32AlphaMultiplier(alpha);
  }
  return rgba;
}
__name(normalizeTextColor, "normalizeTextColor");
function normalizeArgbColor(color, label) {
  let value = color;
  if (typeof value == "string") {
    let match = /^#?([0-9a-f]{8})$/i.exec(value);
    if (!match) throw new RangeError(`${label} must be an 8-digit ARGB color`);
    value = Number.parseInt(match[1], 16);
  }
  if (!Number.isSafeInteger(value) || value < 0 || value > 4294967295)
    throw new RangeError(`${label} must be an unsigned 32-bit ARGB color`);
  return value >>> 0;
}
__name(normalizeArgbColor, "normalizeArgbColor");
function fillOpaque(pixels, color) {
  for (let offset = 0; offset < pixels.length; offset += 4) {
    pixels[offset] = color[0];
    pixels[offset + 1] = color[1];
    pixels[offset + 2] = color[2];
    pixels[offset + 3] = 255;
  }
}
__name(fillOpaque, "fillOpaque");
function normalizeOpaqueColor(color, label) {
  if (Number.isSafeInteger(color) && color >= 0 && color <= 16777215)
    return [color >>> 16, (color >>> 8) & 255, color & 255, 255];
  if (
    (!Array.isArray(color) && !ArrayBuffer.isView(color)) ||
    color.length !== 4 ||
    [...color].some((channel) => !Number.isInteger(channel) || channel < 0 || channel > 255)
  )
    throw new RangeError(`${label} must be a 24-bit integer or RGBA bytes`);
  if (color[3] !== 255) throw new RangeError(`${label} must be opaque in the current native profile`);
  return [...color];
}
__name(normalizeOpaqueColor, "normalizeOpaqueColor");
function floorToTwips(value) {
  return Math.floor(value * 20) / 20;
}
__name(floorToTwips, "floorToTwips");
function roundToQuarterPixel(value) {
  return Math.round(value * 4) / 4;
}
__name(roundToQuarterPixel, "roundToQuarterPixel");
function finiteNumber(value, label) {
  if (!Number.isFinite(value)) throw new TypeError(`${label} must be finite`);
  return value;
}
__name(finiteNumber, "finiteNumber");
function assertSafeRun(value) {
  if (!Number.isSafeInteger(value)) throw new RangeError("text run is too long for exact DefineFont3 layout");
}
__name(assertSafeRun, "assertSafeRun");
