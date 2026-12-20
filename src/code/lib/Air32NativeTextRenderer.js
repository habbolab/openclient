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
  render(e, t = {}) {
    let r = resolveOptions(t);
    let a = String(e);
    let size = r.size;
    let o = r.antiAliasType === "normal";
    let d = resolveLineMetrics(this.font.swfFont, size, o, r.stageQuality);
    let c = o
      ? layoutNormalText(this.font, a, size, r.kerning)
      : layoutNativeText(this.font, a, size, r.kerning, r.letterSpacing, r.textAlign);
    if (!o && this.font.swfFont.alignmentZones != null && r.fontStyle === "italic") {
      c = { ...c, fieldWidth: Math.round((c.fieldWidth + air51AdvancedItalicOverhang(size)) * 20) / 20 };
    }
    if (o && r.stageQuality === "low" && r.fontStyle === "italic" && !this.font.swfFont.flags?.italic) {
      c = { ...c, fieldWidth: c.fieldWidth + lowNormalItalicOverhang(size) };
    }
    let width = r.target?.width ?? Math.max(1, Math.ceil(c.fieldWidth) + r.padding * 2);
    let height = r.target?.height ?? Math.max(1, Math.ceil(d.fieldHeight) + r.padding * 2);
    let b = r.renderingPipeline === "habbo-retained";
    let _ = b ? (r.target?.pixels ?? createAir32RetainedBitmap(width, height)) : null;
    let u = r.target?.pixels ?? new Uint8ClampedArray(width * height * 4);
    if (!b) {
      fillOpaque(u, r.background);
    }
    if (o) {
      if (r.stageQuality === "low") {
        let p = rasterizeLowNormalRun(this.font, c, d, r, width, height);
        if (b) {
          compositeLowNormalRetainedCoverage(p, _, r.color);
        } else {
          compositeLowNormalCoverage(p, u, r.color);
        }
      } else {
        let p = rasterizeNormalRun(this.font, c, d, r, width, height);
        if (b) {
          compositeNormalRetainedCoverage(p, _, r.color);
        } else {
          compositeNormalCoverage(p, u, r.color);
        }
      }
    } else {
      let p = air32ColorType(r.color, r.transformedGlyphColor?.[3] ?? r.color[3]);
      let m = resolveAir32TextFieldCsm(
        size,
        r.thickness,
        r.sharpness,
        p,
        this.font.swfFont.alignmentZones?.csmTableHint ?? 0,
      );
      if (b) {
        if (r.etching) {
          let v = resolveAir32TextFieldCsm(
            size,
            r.thickness,
            r.sharpness,
            air32ColorType(r.color, r.etching.glyphColor[3]),
            this.font.swfFont.alignmentZones?.csmTableHint ?? 0,
          );
          renderAdvancedRetainedPass(
            this.font,
            c,
            d,
            r,
            width,
            height,
            _,
            v,
            r.etching.glyphColor,
            r.etching.offset.x,
            r.etching.offset.y,
            r.underline ? r.etching.lineColor : null,
          );
        }
        renderAdvancedRetainedPass(
          this.font,
          c,
          d,
          r,
          width,
          height,
          _,
          m,
          r.transformedGlyphColor ?? r.color,
          r.target?.offsetX ?? 0,
          r.target?.offsetY ?? 0,
          r.underline ? (r.transformedLineColor ?? r.color) : null,
        );
      } else {
        if (this.font.swfFont.alignmentZones != null)
          for (let i = c.placements.length - 1; i >= 0; i--) {
            let w = c.placements[i];
            if (!w.hasInk) continue;
            let I = requireNativeGlyph(this.font, w.codepoint);
            let C = prepareOccurrence(I, w, d, r.padding, r.textAlign);
            let W = glyphRunCacheKey(w.codepoint, w.phaseIndex, C.setup, m);
            if (this.glyphRunCache.has(W)) continue;
            let T = rasterizeOccurrence(I, C.setup, m);
            this.glyphRunCache.set(W, {
              ...T,
              originOffsetX: T.originX - C.deviceAnchorX,
              originOffsetY: T.originY - C.deviceAnchorY,
            });
          }
        for (let v of c.placements) {
          if (!v.hasInk) continue;
          let w = requireNativeGlyph(this.font, v.codepoint);
          let I = prepareOccurrence(w, v, d, r.padding, r.textAlign);
          let C = glyphRunCacheKey(v.codepoint, v.phaseIndex, I.setup, m);
          let W = this.glyphRunCache.get(C);
          if (!W) {
            let S = rasterizeOccurrence(w, I.setup, m);
            W = { ...S, originOffsetX: S.originX - I.deviceAnchorX, originOffsetY: S.originY - I.deviceAnchorY };
            this.glyphRunCache.set(C, W);
          }
          let T = I.deviceAnchorX + W.originOffsetX;
          let k = I.deviceAnchorY + W.originOffsetY;
          compositeNativeGlyph(W, u, width, height, T, k, r.color);
        }
      }
    }
    if (b && !r.target) {
      u = compositeAir32RetainedToOpaque(_, r.background);
    }
    return { ...c, ...d, width, height, pixels: u, ...(b ? { retainedPixels: _ } : {}) };
  }
  put(e, t, r = 0, a = 0, s = {}) {
    if (!e?.createImageData || !e?.putImageData) throw new TypeError("context must be a Canvas 2D rendering context");
    let o = this.render(t, s);
    let imageData = e.createImageData(o.width, o.height);
    imageData.data.set(o.pixels);
    e.putImageData(imageData, r, a);
    return o;
  }
};
