var Air32NativeTextRenderer = class {
  static {
    __name(this, "Air32NativeTextRenderer");
  }
  constructor(font) {
    if (!font?.profile?.glyphs || !font?.swfGlyphs)
      throw new TypeError("nativeFont must be returned by prepareAir32NativeFont");
    this.font = font;
    this.glyphRunCache = new Map();
  }
  clearGlyphRunCache() {
    this.glyphRunCache.clear();
  }
  render(text, options = {}) {
    let resolved = resolveOptions(options);
    let content = String(text);
    let size = resolved.size;
    let isNormal = resolved.antiAliasType === "normal";
    let lineMetrics = resolveLineMetrics(this.font.swfFont, size, isNormal, resolved.stageQuality);
    let layout = isNormal
      ? layoutNormalText(this.font, content, size, resolved.kerning)
      : layoutNativeText(this.font, content, size, resolved.kerning, resolved.letterSpacing, resolved.textAlign);
    if (!isNormal && this.font.swfFont.alignmentZones != null && resolved.fontStyle === "italic") {
      layout = { ...layout, fieldWidth: Math.round((layout.fieldWidth + air51AdvancedItalicOverhang(size)) * 20) / 20 };
    }
    if (
      isNormal &&
      resolved.stageQuality === "low" &&
      resolved.fontStyle === "italic" &&
      !this.font.swfFont.flags?.italic
    ) {
      layout = { ...layout, fieldWidth: layout.fieldWidth + lowNormalItalicOverhang(size) };
    }
    let width = resolved.target?.width ?? Math.max(1, Math.ceil(layout.fieldWidth) + resolved.padding * 2);
    let height = resolved.target?.height ?? Math.max(1, Math.ceil(lineMetrics.fieldHeight) + resolved.padding * 2);
    let isRetained = resolved.renderingPipeline === "habbo-retained";
    let retainedBitmap = isRetained ? (resolved.target?.pixels ?? createAir32RetainedBitmap(width, height)) : null;
    let pixels = resolved.target?.pixels ?? new Uint8ClampedArray(width * height * 4);
    if (!isRetained) {
      fillOpaque(pixels, resolved.background);
    }
    if (isNormal) {
      if (resolved.stageQuality === "low") {
        let coverage = rasterizeLowNormalRun(this.font, layout, lineMetrics, resolved, width, height);
        if (isRetained) {
          compositeLowNormalRetainedCoverage(coverage, retainedBitmap, resolved.color);
        } else {
          compositeLowNormalCoverage(coverage, pixels, resolved.color);
        }
      } else {
        let coverage = rasterizeNormalRun(this.font, layout, lineMetrics, resolved, width, height);
        if (isRetained) {
          compositeNormalRetainedCoverage(coverage, retainedBitmap, resolved.color);
        } else {
          compositeNormalCoverage(coverage, pixels, resolved.color);
        }
      }
    } else {
      let colorType = air32ColorType(resolved.color, resolved.transformedGlyphColor?.[3] ?? resolved.color[3]);
      let csm = resolveAir32TextFieldCsm(
        size,
        resolved.thickness,
        resolved.sharpness,
        colorType,
        this.font.swfFont.alignmentZones?.csmTableHint ?? 0,
      );
      if (isRetained) {
        if (resolved.etching) {
          let etchingCsm = resolveAir32TextFieldCsm(
            size,
            resolved.thickness,
            resolved.sharpness,
            air32ColorType(resolved.color, resolved.etching.glyphColor[3]),
            this.font.swfFont.alignmentZones?.csmTableHint ?? 0,
          );
          renderAdvancedRetainedPass(
            this.font,
            layout,
            lineMetrics,
            resolved,
            width,
            height,
            retainedBitmap,
            etchingCsm,
            resolved.etching.glyphColor,
            resolved.etching.offset.x,
            resolved.etching.offset.y,
            resolved.underline ? resolved.etching.lineColor : null,
          );
        }
        renderAdvancedRetainedPass(
          this.font,
          layout,
          lineMetrics,
          resolved,
          width,
          height,
          retainedBitmap,
          csm,
          resolved.transformedGlyphColor ?? resolved.color,
          resolved.target?.offsetX ?? 0,
          resolved.target?.offsetY ?? 0,
          resolved.underline ? (resolved.transformedLineColor ?? resolved.color) : null,
        );
      } else {
        if (this.font.swfFont.alignmentZones != null)
          for (let i = layout.placements.length - 1; i >= 0; i--) {
            let placement = layout.placements[i];
            if (!placement.hasInk) continue;
            let glyph = requireNativeGlyph(this.font, placement.codepoint);
            let occurrence = prepareOccurrence(glyph, placement, lineMetrics, resolved.padding, resolved.textAlign);
            let cacheKey = glyphRunCacheKey(placement.codepoint, placement.phaseIndex, occurrence.setup, csm);
            if (this.glyphRunCache.has(cacheKey)) continue;
            let rasterized = rasterizeOccurrence(glyph, occurrence.setup, csm);
            this.glyphRunCache.set(cacheKey, {
              ...rasterized,
              originOffsetX: rasterized.originX - occurrence.deviceAnchorX,
              originOffsetY: rasterized.originY - occurrence.deviceAnchorY,
            });
          }
        for (let placement of layout.placements) {
          if (!placement.hasInk) continue;
          let glyph = requireNativeGlyph(this.font, placement.codepoint);
          let occurrence = prepareOccurrence(glyph, placement, lineMetrics, resolved.padding, resolved.textAlign);
          let cacheKey = glyphRunCacheKey(placement.codepoint, placement.phaseIndex, occurrence.setup, csm);
          let cachedRun = this.glyphRunCache.get(cacheKey);
          if (!cachedRun) {
            let rasterized = rasterizeOccurrence(glyph, occurrence.setup, csm);
            cachedRun = {
              ...rasterized,
              originOffsetX: rasterized.originX - occurrence.deviceAnchorX,
              originOffsetY: rasterized.originY - occurrence.deviceAnchorY,
            };
            this.glyphRunCache.set(cacheKey, cachedRun);
          }
          let glyphX = occurrence.deviceAnchorX + cachedRun.originOffsetX;
          let glyphY = occurrence.deviceAnchorY + cachedRun.originOffsetY;
          compositeNativeGlyph(cachedRun, pixels, width, height, glyphX, glyphY, resolved.color);
        }
      }
    }
    if (isRetained && !resolved.target) {
      pixels = compositeAir32RetainedToOpaque(retainedBitmap, resolved.background);
    }
    return {
      ...layout,
      ...lineMetrics,
      width,
      height,
      pixels,
      ...(isRetained ? { retainedPixels: retainedBitmap } : {}),
    };
  }
  put(context, text, destX = 0, destY = 0, options = {}) {
    if (!context?.createImageData || !context?.putImageData)
      throw new TypeError("context must be a Canvas 2D rendering context");
    let rendered = this.render(text, options);
    let imageData = context.createImageData(rendered.width, rendered.height);
    imageData.data.set(rendered.pixels);
    context.putImageData(imageData, destX, destY);
    return rendered;
  }
};
