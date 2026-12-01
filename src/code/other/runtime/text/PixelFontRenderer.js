var PixelFontRenderer = class PixelFontRenderer {
  static {
    __name(this, "PixelFontRenderer");
  }
  static GLYPH_RASTER_SIZE = 9;
  static GLYPH_CACHE_LIMIT = 512;
  static _glyphBitmapCache = new Map();
  _scratchCanvas = null;
  _scratchContext = null;
  supportsFontFamily(e) {
    return isVolterFontFamily(e);
  }
  measureTextWidth(e, t) {
    if (!this.supportsFontFamily(t.fontFamily)) return null;
    if (e.length === 0) return 0;
    let r = this.resolveParsedFont(t);
    return r == null ? null : this.layoutGlyphAdvances(e, t, r).width;
  }
  drawPixelText(e, t, r, a, s, o, d) {
    if (!this.supportsFontFamily(o.fontFamily) || t.length === 0) return false;
    let c = this.resolveParsedFont(o);
    if (c == null) {
      d();
      return true;
    }
    let f = Array.from(t);
    let l = c.stringToGlyphs(t);
    let b = this.layoutGlyphAdvances(t, o, c);
    let _ = this.getGlyphScale(o);
    let u = this.unscaleLineMetrics(s, _);
    let p = PixelFontRenderer.GLYPH_RASTER_SIZE / Math.max(1, c.unitsPerEm);
    let m = Math.round(s.baseline);
    let v = o.antiAliasType === "advanced" && isNearWhiteColor(o.color);
    for (let w = 0; w < f.length; w++) {
      let I = l[w];
      if (I == null) {
        d();
        return true;
      }
      let C = this.getGlyphBitmap(f[w], I, c, o, u, p, v);
      if (C == null) {
        d();
        return true;
      }
      e.save();
      e.imageSmoothingEnabled = false;
      e.drawImage(
        C.surface,
        Math.round(r + b.positions[w] + C.glyphOffsetX),
        Math.round(a - m + C.glyphOffsetY),
        C.glyphDrawWidth,
        C.glyphDrawHeight,
      );
      e.restore();
    }
    return true;
  }
  getScratchCanvas(e, t) {
    if (this._scratchCanvas == null) {
      this._scratchCanvas = createCanvasSurface(e, t);
      this._scratchContext = this._scratchCanvas != null ? getCanvasContext2d(this._scratchCanvas) : null;
    }
    return this._scratchCanvas == null
      ? null
      : ((this._scratchCanvas.width !== e || this._scratchCanvas.height !== t) &&
          ((this._scratchCanvas.width = e), (this._scratchCanvas.height = t)),
        this._scratchCanvas);
  }
  resolveParsedFont(e) {
    let t = e.bold ? "700" : "400";
    let r = e.italic ? "italic" : "normal";
    let a = getParsedFont(e.fontFamily, t, r);
    if (a != null) return a;
    if (isVolterFontFamily(e.fontFamily)) {
      if (e.fontFamily.trim().toLowerCase() === "volter bold") return getParsedFont("Volter", "700", r);
      if (e.bold) return getParsedFont("Volter Bold", "400", r);
    }
    return null;
  }
  layoutGlyphAdvances(e, t, r) {
    let a = r.stringToGlyphs(e);
    let s = t.fontSize / Math.max(1, r.unitsPerEm);
    let o = [];
    let d = 0;
    for (let c = 0; c < a.length; c++) {
      o.push(Math.round(d));
      d += (a[c].advanceWidth ?? r.unitsPerEm) * s;
      if (c + 1 < a.length) {
        d += t.letterSpacing;
      }
    }
    return { positions: o, width: Math.max(0, Math.round(d)) };
  }
  getGlyphScale(e) {
    return Math.max(1 / PixelFontRenderer.GLYPH_RASTER_SIZE, e.fontSize / PixelFontRenderer.GLYPH_RASTER_SIZE);
  }
  unscaleLineMetrics(e, t) {
    return {
      ascent: e.ascent / t,
      descent: e.descent / t,
      lineGap: e.lineGap / t,
      lineHeight: e.lineHeight / t,
      baseline: e.baseline / t,
    };
  }
  measurePathWidth(e) {
    let t = Number.POSITIVE_INFINITY;
    let r = Number.NEGATIVE_INFINITY;
    for (let a of e)
      if (typeof a.x == "number") {
        t = Math.min(t, a.x);
        r = Math.max(r, a.x);
      }
    return !Number.isFinite(t) || !Number.isFinite(r) ? 0 : Math.max(0, r - t);
  }
  getGlyphBitmap(e, t, r, a, s, o, d) {
    let c = this.getGlyphScale(a);
    let f = t.getPath(0, 0, PixelFontRenderer.GLYPH_RASTER_SIZE);
    let l = Math.max(1, Math.round((t.advanceWidth ?? r.unitsPerEm) * o));
    let b = Math.max(l, Math.ceil(this.measurePathWidth(f.commands)));
    let _ = d ? 2 : 1;
    let u = Math.round(s.baseline);
    let p = Math.max(1, Math.ceil(s.lineHeight));
    let m = this.createGlyphCacheKey(e, a, b, p, u, _, d);
    let v = PixelFontRenderer._glyphBitmapCache.get(m);
    if (v != null) {
      PixelFontRenderer._glyphBitmapCache.delete(m);
      PixelFontRenderer._glyphBitmapCache.set(m, v);
      return v;
    }
    let w = Math.max(1, b + _ * 2);
    let I = Math.max(1, p + _ * 2);
    let C = this.getScratchCanvas(w, I);
    let E = this._scratchContext;
    if (C == null || E == null) return null;
    E.clearRect(0, 0, w, I);
    E.imageSmoothingEnabled = false;
    let R = E.createImageData(w, I);
    this.rasterizeGlyphPath(R, f.commands, _, u + _);
    thresholdGlyphCoverage(R, a.color, {
      threshold: a.bold ? 88 : 104,
      haloAlpha: Math.round(0.3 * 255),
      cornerHalo: d,
    });
    let k = createCanvasSurface(w, I);
    let S = getCanvasContext2d(k);
    if (k == null || S == null) return null;
    S.putImageData(R, 0, 0);
    let G = {
      surface: k,
      glyphOffsetX: -(_ * c),
      glyphOffsetY: -(_ * c),
      glyphDrawWidth: Math.max(1, Math.round(w * c)),
      glyphDrawHeight: Math.max(1, Math.round(I * c)),
    };
    PixelFontRenderer._glyphBitmapCache.set(m, G);
    this.trimGlyphCache();
    return G;
  }
  createGlyphCacheKey(e, t, r, a, s, o, d) {
    return [
      normalizeFontFamily(t.fontFamily),
      t.bold ? "700" : "400",
      t.italic ? "italic" : "normal",
      Math.round(t.fontSize),
      t.color >>> 0,
      d ? "halo" : "solid",
      r,
      a,
      s,
      o,
      e,
    ].join("|");
  }
  trimGlyphCache() {
    for (; PixelFontRenderer._glyphBitmapCache.size > PixelFontRenderer.GLYPH_CACHE_LIMIT;) {
      let e = PixelFontRenderer._glyphBitmapCache.keys().next().value;
      if (typeof e != "string") break;
      PixelFontRenderer._glyphBitmapCache.delete(e);
    }
  }
  rasterizeGlyphPath(e, t, r, a) {
    let s = this.pathCommandsToContours(t);
    if (s.length === 0) return;
    let o = e.data;
    let d = e.width;
    let c = e.height;
    for (let f = 0; f < c; f++)
      for (let l = 0; l < d; l++) {
        let b = l + 0.5 - r;
        let _ = f + 0.5 - a;
        if (this.isPointInContours(b, _, s)) {
          o[(f * d + l) * 4 + 3] = 255;
        }
      }
  }
  pathCommandsToContours(e) {
    let t = [];
    let r = [];
    let a = __name(() => {
      if (r.length > 0) {
        t.push(r);
        r = [];
      }
    }, "flushContour");
    for (let s of e) {
      if (s.type === "M") {
        a();
        r.push({ x: s.x ?? 0, y: s.y ?? 0 });
        continue;
      }
      if (s.type === "L") {
        r.push({ x: s.x ?? 0, y: s.y ?? 0 });
        continue;
      }
      if (s.type === "Z") {
        a();
      }
    }
    a();
    return t;
  }
  isPointInContours(e, t, r) {
    let a = false;
    for (let s of r)
      if (this.isPointInContour(e, t, s)) {
        a = !a;
      }
    return a;
  }
  isPointInContour(e, t, r) {
    let a = false;
    for (let s = 0, o = r.length - 1; s < r.length; o = s++) {
      let d = r[s];
      let c = r[o];
      if (d.y > t != c.y > t && e < ((c.x - d.x) * (t - d.y)) / (c.y - d.y || Number.EPSILON) + d.x) {
        a = !a;
      }
    }
    return a;
  }
};
