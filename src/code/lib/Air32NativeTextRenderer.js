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
        let p = rasterizeLowNormalRun(this.font, layout, lineMetrics, resolved, width, height);
        if (isRetained) {
          compositeLowNormalRetainedCoverage(p, retainedBitmap, resolved.color);
        } else {
          compositeLowNormalCoverage(p, pixels, resolved.color);
        }
      } else {
        let p = rasterizeNormalRun(this.font, layout, lineMetrics, resolved, width, height);
        if (isRetained) {
          compositeNormalRetainedCoverage(p, retainedBitmap, resolved.color);
        } else {
          compositeNormalCoverage(p, pixels, resolved.color);
        }
      }
    } else {
      let p = air32ColorType(resolved.color, resolved.transformedGlyphColor?.[3] ?? resolved.color[3]);
      let csm = resolveAir32TextFieldCsm(
        size,
        resolved.thickness,
        resolved.sharpness,
        p,
        this.font.swfFont.alignmentZones?.csmTableHint ?? 0,
      );
      if (isRetained) {
        if (resolved.etching) {
          let v = resolveAir32TextFieldCsm(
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
            v,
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
            let w = layout.placements[i];
            if (!w.hasInk) continue;
            let I = requireNativeGlyph(this.font, w.codepoint);
            let C = prepareOccurrence(I, w, lineMetrics, resolved.padding, resolved.textAlign);
            let W = glyphRunCacheKey(w.codepoint, w.phaseIndex, C.setup, csm);
            if (this.glyphRunCache.has(W)) continue;
            let T = rasterizeOccurrence(I, C.setup, csm);
            this.glyphRunCache.set(W, {
              ...T,
              originOffsetX: T.originX - C.deviceAnchorX,
              originOffsetY: T.originY - C.deviceAnchorY,
            });
          }
        for (let v of layout.placements) {
          if (!v.hasInk) continue;
          let w = requireNativeGlyph(this.font, v.codepoint);
          let I = prepareOccurrence(w, v, lineMetrics, resolved.padding, resolved.textAlign);
          let C = glyphRunCacheKey(v.codepoint, v.phaseIndex, I.setup, csm);
          let W = this.glyphRunCache.get(C);
          if (!W) {
            let rasterized = rasterizeOccurrence(w, I.setup, csm);
            W = {
              ...rasterized,
              originOffsetX: rasterized.originX - I.deviceAnchorX,
              originOffsetY: rasterized.originY - I.deviceAnchorY,
            };
            this.glyphRunCache.set(C, W);
          }
          let T = I.deviceAnchorX + W.originOffsetX;
          let glyphY = I.deviceAnchorY + W.originOffsetY;
          compositeNativeGlyph(W, pixels, width, height, T, glyphY, resolved.color);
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
