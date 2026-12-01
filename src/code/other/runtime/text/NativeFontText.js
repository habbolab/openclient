var NativeFontText = class {
  static {
    __name(this, "NativeFontText");
  }
  static get revision() {
    return nativeFontRevision;
  }
  static supports(e, t = "") {
    let r = findNativeFont(e);
    if (
      !r ||
      !Number.isSafeInteger(e.fontSize) ||
      e.fontSize <= 0 ||
      e.fontSize > 256 ||
      !["left", "center", "right"].includes(e.textAlign ?? "left") ||
      !Number.isFinite(e.letterSpacing) ||
      !Number.isFinite(e.thickness) ||
      !Number.isFinite(e.sharpness) ||
      (e.letterSpacing !== 0 && (e.antiAliasType !== "advanced" || r.font.swfFont.alignmentZones == null)) ||
      (e.antiAliasType !== "normal" && (e.antiAliasType !== "advanced" || e.gridFitType !== "pixel")) ||
      !["none", "pixel", "subpixel"].includes(e.gridFitType) ||
      (e.antiAliasType === "normal" && !r.font.fontKey.toLowerCase().includes("volter"))
    )
      return false;
    for (let a = 0; a < t.length; a++) {
      let s = r.font.swfGlyphs.get(t.charCodeAt(a));
      if (!s || (s.hasInk && !r.font.profile.glyphs.has(t.charCodeAt(a)))) return false;
    }
    return true;
  }
  static measure(e, t) {
    if (!this.supports(t, e)) return null;
    let r = findNativeFont(t).font;
    return t.antiAliasType === "normal"
      ? layoutNormalText(r, e, t.fontSize, t.kerning).textWidth
      : layoutNativeText(r, e, t.fontSize, t.kerning, t.letterSpacing, t.textAlign).textWidth;
  }
  static measureGlyphPositions(e, t) {
    if (!this.supports(t, e)) return null;
    let r = findNativeFont(t).font;
    let a =
      t.antiAliasType === "normal"
        ? layoutNormalText(r, e, t.fontSize, t.kerning)
        : layoutNativeText(r, e, t.fontSize, t.kerning, t.letterSpacing, t.textAlign);
    return [...a.placements.map((s) => Math.floor(s.penX * 20) / 20), a.textWidth];
  }
  static metrics(e) {
    if (!this.supports(e)) return null;
    let t = findNativeFont(e).font.swfFont;
    let r = Math.floor(((t.metrics.ascent * e.fontSize) / t.emSquare) * 20) / 20;
    let a = Math.floor(((t.metrics.descent * e.fontSize) / t.emSquare) * 20) / 20;
    let s =
      e.antiAliasType === "normal" && e.stageQuality !== "low" ? Math.round((r + 2) * 4) / 4 : roundTiesEven(r + 2);
    return { ascent: r, descent: a, lineGap: 0, lineHeight: r + a + e.leading, baseline: s - 2 };
  }
  static getItalicOverhang(e) {
    return !e.italic || !this.supports(e)
      ? 0
      : e.antiAliasType === "advanced"
        ? Math.floor((e.fontSize * Math.fround(0.28) + Math.fround(1.04)) * 20) / 20
        : e.stageQuality === "low" && !findNativeFont(e).font.swfFont.flags?.italic
          ? Math.floor(e.fontSize * 0.8) / 2
          : 0;
  }
  static render(e, t) {
    if (!this.supports(t, e)) return null;
    let r = this.measure(e, t);
    if (r > 16384 || (r + 128) * (t.fontSize * 2 + 8) > 2 * 1024 * 1024) return null;
    let a = findNativeFont(t);
    return a.renderer.render(e, { ...toNativeRenderOptions(t), rasterCache: a.rasterCache });
  }
  static renderIntoTarget(e, t, r) {
    let a = findNativeFont(t);
    a.renderer.render(e, { ...toNativeRenderOptions(t), target: r, rasterCache: a.rasterCache });
  }
  static premultiply(e) {
    for (let t = 0; t < e.length; t += 4) {
      let r = e[t + 3];
      if (r !== 255) {
        if (r === 0) {
          e[t] = e[t + 1] = e[t + 2] = 0;
          continue;
        }
        e[t] = Math.round((e[t] * r) / 255);
        e[t + 1] = Math.round((e[t + 1] * r) / 255);
        e[t + 2] = Math.round((e[t + 2] * r) / 255);
      }
    }
  }
  static unpremultiply(e) {
    for (let t = 0; t < e.length; t += 4) {
      let r = e[t + 3];
      if (r !== 255) {
        if (r === 0) {
          e[t] = e[t + 1] = e[t + 2] = 0;
          continue;
        }
        e[t] = Math.min(255, Math.round((e[t] * 255) / r));
        e[t + 1] = Math.min(255, Math.round((e[t + 1] * 255) / r));
        e[t + 2] = Math.min(255, Math.round((e[t + 2] * 255) / r));
      }
    }
  }
  static draw(e, t, r, a, s) {
    if (!this.supports(s, t)) return false;
    if (!t) return true;
    let o = JSON.stringify([nativeFontRevision, s, t]);
    let d = nativeTextSurfaces.get(o);
    if (d) nativeTextSurfaces.delete(o);
    else {
      let c = this.render(t, s);
      if (!c) return false;
      let f = createCanvasSurface(c.width, c.height);
      let l = getCanvasContext2d(f);
      if (!f || !l) return false;
      let b = l.createImageData(c.width, c.height);
      b.data.set(c.retainedPixels);
      this.unpremultiply(b.data);
      l.putImageData(b, 0, 0);
      d = { surface: f, baseline: c.baseline, bytes: c.width * c.height * 4 };
      nativeTextSurfaceBytes += d.bytes;
    }
    for (
      nativeTextSurfaces.set(o, d), e.drawImage(d.surface, Math.round(r - 2), Math.round(a - d.baseline));
      nativeTextSurfaceBytes > NATIVE_TEXT_SURFACE_MAX_BYTES ||
      nativeTextSurfaces.size > NATIVE_TEXT_SURFACE_MAX_ENTRIES;
    ) {
      let c = nativeTextSurfaces.entries().next().value;
      if (!c) break;
      nativeTextSurfaces.delete(c[0]);
      nativeTextSurfaceBytes -= c[1].bytes;
      c[1].surface.width = c[1].surface.height = 1;
    }
    return true;
  }
};
