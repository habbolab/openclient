var NativeFontText = class {
  static {
    __name(this, "NativeFontText");
  }
  static get revision() {
    return nativeFontRevision;
  }
  static supports(options, text = "") {
    let nativeFont = findNativeFont(options);
    if (
      !nativeFont ||
      !Number.isSafeInteger(options.fontSize) ||
      options.fontSize <= 0 ||
      options.fontSize > 256 ||
      !["left", "center", "right"].includes(options.textAlign ?? "left") ||
      !Number.isFinite(options.letterSpacing) ||
      !Number.isFinite(options.thickness) ||
      !Number.isFinite(options.sharpness) ||
      (options.letterSpacing !== 0 &&
        (options.antiAliasType !== "advanced" || nativeFont.font.swfFont.alignmentZones == null)) ||
      (options.antiAliasType !== "normal" &&
        (options.antiAliasType !== "advanced" || options.gridFitType !== "pixel")) ||
      !["none", "pixel", "subpixel"].includes(options.gridFitType) ||
      (options.antiAliasType === "normal" && !nativeFont.font.fontKey.toLowerCase().includes("volter"))
    )
      return false;
    for (let i = 0; i < text.length; i++) {
      let swfGlyph = nativeFont.font.swfGlyphs.get(text.charCodeAt(i));
      if (!swfGlyph || (swfGlyph.hasInk && !nativeFont.font.profile.glyphs.has(text.charCodeAt(i)))) return false;
    }
    return true;
  }
  static measure(text, options) {
    if (!this.supports(options, text)) return null;
    let font = findNativeFont(options).font;
    return options.antiAliasType === "normal"
      ? layoutNormalText(font, text, options.fontSize, options.kerning).textWidth
      : layoutNativeText(font, text, options.fontSize, options.kerning, options.letterSpacing, options.textAlign)
          .textWidth;
  }
  static measureGlyphPositions(text, options) {
    if (!this.supports(options, text)) return null;
    let font = findNativeFont(options).font;
    let layout =
      options.antiAliasType === "normal"
        ? layoutNormalText(font, text, options.fontSize, options.kerning)
        : layoutNativeText(font, text, options.fontSize, options.kerning, options.letterSpacing, options.textAlign);
    return [...layout.placements.map((placement) => Math.floor(placement.penX * 20) / 20), layout.textWidth];
  }
  static metrics(options) {
    if (!this.supports(options)) return null;
    let swfFont = findNativeFont(options).font.swfFont;
    let ascent = Math.floor(((swfFont.metrics.ascent * options.fontSize) / swfFont.emSquare) * 20) / 20;
    let descent = Math.floor(((swfFont.metrics.descent * options.fontSize) / swfFont.emSquare) * 20) / 20;
    let ascentWithPadding =
      options.antiAliasType === "normal" && options.stageQuality !== "low"
        ? Math.round((ascent + 2) * 4) / 4
        : roundTiesEven(ascent + 2);
    return {
      ascent,
      descent,
      lineGap: 0,
      lineHeight: ascent + descent + options.leading,
      baseline: ascentWithPadding - 2,
    };
  }
  static getItalicOverhang(options) {
    return !options.italic || !this.supports(options)
      ? 0
      : options.antiAliasType === "advanced"
        ? Math.floor((options.fontSize * Math.fround(0.28) + Math.fround(1.04)) * 20) / 20
        : options.stageQuality === "low" && !findNativeFont(options).font.swfFont.flags?.italic
          ? Math.floor(options.fontSize * 0.8) / 2
          : 0;
  }
  static render(text, options) {
    if (!this.supports(options, text)) return null;
    let textWidth = this.measure(text, options);
    if (textWidth > 16384 || (textWidth + 128) * (options.fontSize * 2 + 8) > 2 * 1024 * 1024) return null;
    let nativeFont = findNativeFont(options);
    return nativeFont.renderer.render(text, { ...toNativeRenderOptions(options), rasterCache: nativeFont.rasterCache });
  }
  static renderIntoTarget(text, options, target) {
    let nativeFont = findNativeFont(options);
    nativeFont.renderer.render(text, {
      ...toNativeRenderOptions(options),
      target,
      rasterCache: nativeFont.rasterCache,
    });
  }
  static premultiply(pixels) {
    for (let i = 0; i < pixels.length; i += 4) {
      let alpha = pixels[i + 3];
      if (alpha !== 255) {
        if (alpha === 0) {
          pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
          continue;
        }
        pixels[i] = Math.round((pixels[i] * alpha) / 255);
        pixels[i + 1] = Math.round((pixels[i + 1] * alpha) / 255);
        pixels[i + 2] = Math.round((pixels[i + 2] * alpha) / 255);
      }
    }
  }
  static unpremultiply(pixels) {
    for (let i = 0; i < pixels.length; i += 4) {
      let alpha = pixels[i + 3];
      if (alpha !== 255) {
        if (alpha === 0) {
          pixels[i] = pixels[i + 1] = pixels[i + 2] = 0;
          continue;
        }
        pixels[i] = Math.min(255, Math.round((pixels[i] * 255) / alpha));
        pixels[i + 1] = Math.min(255, Math.round((pixels[i + 1] * 255) / alpha));
        pixels[i + 2] = Math.min(255, Math.round((pixels[i + 2] * 255) / alpha));
      }
    }
  }
  static draw(context, text, x, y, options) {
    if (!this.supports(options, text)) return false;
    if (!text) return true;
    let cacheKey = JSON.stringify([nativeFontRevision, options, text]);
    let surfaceEntry = nativeTextSurfaces.get(cacheKey);
    if (surfaceEntry) nativeTextSurfaces.delete(cacheKey);
    else {
      let rendered = this.render(text, options);
      if (!rendered) return false;
      let canvasSurface = createCanvasSurface(rendered.width, rendered.height);
      let canvasContext2d = getCanvasContext2d(canvasSurface);
      if (!canvasSurface || !canvasContext2d) return false;
      let imageData = canvasContext2d.createImageData(rendered.width, rendered.height);
      imageData.data.set(rendered.retainedPixels);
      this.unpremultiply(imageData.data);
      canvasContext2d.putImageData(imageData, 0, 0);
      surfaceEntry = {
        surface: canvasSurface,
        baseline: rendered.baseline,
        bytes: rendered.width * rendered.height * 4,
      };
      nativeTextSurfaceBytes += surfaceEntry.bytes;
    }
    for (
      nativeTextSurfaces.set(cacheKey, surfaceEntry),
        context.drawImage(surfaceEntry.surface, Math.round(x - 2), Math.round(y - surfaceEntry.baseline));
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
