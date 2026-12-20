var NativeFontText = class {
  static {
    __name(this, "NativeFontText");
  }
  static get revision() {
    return nativeFontRevision;
  }
  static supports(e, t = "") {
    let nativeFont = findNativeFont(e);
    if (
      !nativeFont ||
      !Number.isSafeInteger(e.fontSize) ||
      e.fontSize <= 0 ||
      e.fontSize > 256 ||
      !["left", "center", "right"].includes(e.textAlign ?? "left") ||
      !Number.isFinite(e.letterSpacing) ||
      !Number.isFinite(e.thickness) ||
      !Number.isFinite(e.sharpness) ||
      (e.letterSpacing !== 0 && (e.antiAliasType !== "advanced" || nativeFont.font.swfFont.alignmentZones == null)) ||
      (e.antiAliasType !== "normal" && (e.antiAliasType !== "advanced" || e.gridFitType !== "pixel")) ||
      !["none", "pixel", "subpixel"].includes(e.gridFitType) ||
      (e.antiAliasType === "normal" && !nativeFont.font.fontKey.toLowerCase().includes("volter"))
    )
      return false;
    for (let i = 0; i < t.length; i++) {
      let s = nativeFont.font.swfGlyphs.get(t.charCodeAt(i));
      if (!s || (s.hasInk && !nativeFont.font.profile.glyphs.has(t.charCodeAt(i)))) return false;
    }
    return true;
  }
  static measure(e, t) {
    if (!this.supports(t, e)) return null;
    let font = findNativeFont(t).font;
    return t.antiAliasType === "normal"
      ? layoutNormalText(font, e, t.fontSize, t.kerning).textWidth
      : layoutNativeText(font, e, t.fontSize, t.kerning, t.letterSpacing, t.textAlign).textWidth;
  }
  static measureGlyphPositions(e, t) {
    if (!this.supports(t, e)) return null;
    let font = findNativeFont(t).font;
    let a =
      t.antiAliasType === "normal"
        ? layoutNormalText(font, e, t.fontSize, t.kerning)
        : layoutNativeText(font, e, t.fontSize, t.kerning, t.letterSpacing, t.textAlign);
    return [...a.placements.map((s) => Math.floor(s.penX * 20) / 20), a.textWidth];
  }
  static metrics(e) {
    if (!this.supports(e)) return null;
    let swfFont = findNativeFont(e).font.swfFont;
    let r = Math.floor(((swfFont.metrics.ascent * e.fontSize) / swfFont.emSquare) * 20) / 20;
    let a = Math.floor(((swfFont.metrics.descent * e.fontSize) / swfFont.emSquare) * 20) / 20;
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
    let nativeFont = findNativeFont(t);
    return nativeFont.renderer.render(e, { ...toNativeRenderOptions(t), rasterCache: nativeFont.rasterCache });
  }
  static renderIntoTarget(e, t, target) {
    let nativeFont = findNativeFont(t);
    nativeFont.renderer.render(e, { ...toNativeRenderOptions(t), target, rasterCache: nativeFont.rasterCache });
  }
  static premultiply(e) {
    for (let i = 0; i < e.length; i += 4) {
      let r = e[i + 3];
      if (r !== 255) {
        if (r === 0) {
          e[i] = e[i + 1] = e[i + 2] = 0;
          continue;
        }
        e[i] = Math.round((e[i] * r) / 255);
        e[i + 1] = Math.round((e[i + 1] * r) / 255);
        e[i + 2] = Math.round((e[i + 2] * r) / 255);
      }
    }
  }
  static unpremultiply(e) {
    for (let i = 0; i < e.length; i += 4) {
      let r = e[i + 3];
      if (r !== 255) {
        if (r === 0) {
          e[i] = e[i + 1] = e[i + 2] = 0;
          continue;
        }
        e[i] = Math.min(255, Math.round((e[i] * 255) / r));
        e[i + 1] = Math.min(255, Math.round((e[i + 1] * 255) / r));
        e[i + 2] = Math.min(255, Math.round((e[i + 2] * 255) / r));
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
      let canvasSurface = createCanvasSurface(c.width, c.height);
      let canvasContext2d = getCanvasContext2d(canvasSurface);
      if (!canvasSurface || !canvasContext2d) return false;
      let imageData = canvasContext2d.createImageData(c.width, c.height);
      imageData.data.set(c.retainedPixels);
      this.unpremultiply(imageData.data);
      canvasContext2d.putImageData(imageData, 0, 0);
      d = { surface: canvasSurface, baseline: c.baseline, bytes: c.width * c.height * 4 };
      nativeTextSurfaceBytes += d.bytes;
    }
    for (
      nativeTextSurfaces.set(o, d), e.drawImage(d.surface, Math.round(r - 2), Math.round(a - d.baseline));
      nativeTextSurfaceBytes > NATIVE_TEXT_SURFACE_MAX_BYTES ||
      nativeTextSurfaces.size > NATIVE_TEXT_SURFACE_MAX_ENTRIES;
    ) {
      let value = nativeTextSurfaces.entries().next().value;
      if (!value) break;
      nativeTextSurfaces.delete(value[0]);
      nativeTextSurfaceBytes -= value[1].bytes;
      value[1].surface.width = value[1].surface.height = 1;
    }
    return true;
  }
};
