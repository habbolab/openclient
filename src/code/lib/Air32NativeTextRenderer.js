var Air32NativeTextRenderer = class {
  static {
    __name(this, "Air32NativeTextRenderer");
  }
  constructor(e) {
    if (!e?.profile?.glyphs || !e?.swfGlyphs)
      throw new TypeError("nativeFont must be returned by prepareAir32NativeFont");
    this.font = e;
    this.glyphRunCache = new Map();
  }
  clearGlyphRunCache() {
    this.glyphRunCache.clear();
  }
  render(e, t = {}) {
    let r = resolveOptions(t);
    let a = String(e);
    let s = r.size;
    let o = r.antiAliasType === "normal";
    let d = resolveLineMetrics(this.font.swfFont, s, o, r.stageQuality);
    let c = o
      ? layoutNormalText(this.font, a, s, r.kerning)
      : layoutNativeText(this.font, a, s, r.kerning, r.letterSpacing, r.textAlign);
    if (!o && this.font.swfFont.alignmentZones != null && r.fontStyle === "italic") {
      c = { ...c, fieldWidth: Math.round((c.fieldWidth + air51AdvancedItalicOverhang(s)) * 20) / 20 };
    }
    if (o && r.stageQuality === "low" && r.fontStyle === "italic" && !this.font.swfFont.flags?.italic) {
      c = { ...c, fieldWidth: c.fieldWidth + lowNormalItalicOverhang(s) };
    }
    let f = r.target?.width ?? Math.max(1, Math.ceil(c.fieldWidth) + r.padding * 2);
    let l = r.target?.height ?? Math.max(1, Math.ceil(d.fieldHeight) + r.padding * 2);
    let b = r.renderingPipeline === "habbo-retained";
    let _ = b ? (r.target?.pixels ?? createAir32RetainedBitmap(f, l)) : null;
    let u = r.target?.pixels ?? new Uint8ClampedArray(f * l * 4);
    if (!b) {
      fillOpaque(u, r.background);
    }
    if (o) {
      if (r.stageQuality === "low") {
        let p = rasterizeLowNormalRun(this.font, c, d, r, f, l);
        if (b) {
          compositeLowNormalRetainedCoverage(p, _, r.color);
        } else {
          compositeLowNormalCoverage(p, u, r.color);
        }
      } else {
        let p = rasterizeNormalRun(this.font, c, d, r, f, l);
        if (b) {
          compositeNormalRetainedCoverage(p, _, r.color);
        } else {
          compositeNormalCoverage(p, u, r.color);
        }
      }
    } else {
      let p = air32ColorType(r.color, r.transformedGlyphColor?.[3] ?? r.color[3]);
      let m = resolveAir32TextFieldCsm(
        s,
        r.thickness,
        r.sharpness,
        p,
        this.font.swfFont.alignmentZones?.csmTableHint ?? 0,
      );
      if (b) {
        if (r.etching) {
          let v = resolveAir32TextFieldCsm(
            s,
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
            f,
            l,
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
          f,
          l,
          _,
          m,
          r.transformedGlyphColor ?? r.color,
          r.target?.offsetX ?? 0,
          r.target?.offsetY ?? 0,
          r.underline ? (r.transformedLineColor ?? r.color) : null,
        );
      } else {
        if (this.font.swfFont.alignmentZones != null)
          for (let v = c.placements.length - 1; v >= 0; v--) {
            let w = c.placements[v];
            if (!w.hasInk) continue;
            let I = requireNativeGlyph(this.font, w.codepoint);
            let C = prepareOccurrence(I, w, d, r.padding, r.textAlign);
            let E = glyphRunCacheKey(w.codepoint, w.phaseIndex, C.setup, m);
            if (this.glyphRunCache.has(E)) continue;
            let R = rasterizeOccurrence(I, C.setup, m);
            this.glyphRunCache.set(E, {
              ...R,
              originOffsetX: R.originX - C.deviceAnchorX,
              originOffsetY: R.originY - C.deviceAnchorY,
            });
          }
        for (let v of c.placements) {
          if (!v.hasInk) continue;
          let w = requireNativeGlyph(this.font, v.codepoint);
          let I = prepareOccurrence(w, v, d, r.padding, r.textAlign);
          let C = glyphRunCacheKey(v.codepoint, v.phaseIndex, I.setup, m);
          let E = this.glyphRunCache.get(C);
          if (!E) {
            let S = rasterizeOccurrence(w, I.setup, m);
            E = { ...S, originOffsetX: S.originX - I.deviceAnchorX, originOffsetY: S.originY - I.deviceAnchorY };
            this.glyphRunCache.set(C, E);
          }
          let R = I.deviceAnchorX + E.originOffsetX;
          let k = I.deviceAnchorY + E.originOffsetY;
          compositeNativeGlyph(E, u, f, l, R, k, r.color);
        }
      }
    }
    if (b && !r.target) {
      u = compositeAir32RetainedToOpaque(_, r.background);
    }
    return { ...c, ...d, width: f, height: l, pixels: u, ...(b ? { retainedPixels: _ } : {}) };
  }
  put(e, t, r = 0, a = 0, s = {}) {
    if (!e?.createImageData || !e?.putImageData) throw new TypeError("context must be a Canvas 2D rendering context");
    let o = this.render(t, s);
    let d = e.createImageData(o.width, o.height);
    d.data.set(o.pixels);
    e.putImageData(d, r, a);
    return o;
  }
};
