var PixelFontRenderer = class PixelFontRenderer {
  static {
    __name(this, "PixelFontRenderer");
  }
  static GLYPH_RASTER_SIZE = 9;
  static GLYPH_CACHE_LIMIT = 512;
  static _glyphBitmapCache = new Map();
  _scratchCanvas = null;
  _scratchContext = null;
  supportsFontFamily(fontFamily) {
    return isVolterFontFamily(fontFamily);
  }
  measureTextWidth(text, options) {
    if (!this.supportsFontFamily(options.fontFamily)) return null;
    if (text.length === 0) return 0;
    let parsedFont = this.resolveParsedFont(options);
    return parsedFont == null ? null : this.layoutGlyphAdvances(text, options, parsedFont).width;
  }
  drawPixelText(context, text, x, y, lineMetrics, options, onFailure) {
    if (!this.supportsFontFamily(options.fontFamily) || text.length === 0) return false;
    let parsedFont = this.resolveParsedFont(options);
    if (parsedFont == null) {
      onFailure();
      return true;
    }
    let characters = Array.from(text);
    let glyphs = parsedFont.stringToGlyphs(text);
    let layout = this.layoutGlyphAdvances(text, options, parsedFont);
    let glyphScale = this.getGlyphScale(options);
    let unscaledMetrics = this.unscaleLineMetrics(lineMetrics, glyphScale);
    let unitScale = PixelFontRenderer.GLYPH_RASTER_SIZE / Math.max(1, parsedFont.unitsPerEm);
    let baseline = Math.round(lineMetrics.baseline);
    let haloEnabled = options.antiAliasType === "advanced" && isNearWhiteColor(options.color);
    for (let i = 0; i < characters.length; i++) {
      let glyph = glyphs[i];
      if (glyph == null) {
        onFailure();
        return true;
      }
      let glyphBitmap = this.getGlyphBitmap(
        characters[i],
        glyph,
        parsedFont,
        options,
        unscaledMetrics,
        unitScale,
        haloEnabled,
      );
      if (glyphBitmap == null) {
        onFailure();
        return true;
      }
      context.save();
      context.imageSmoothingEnabled = false;
      context.drawImage(
        glyphBitmap.surface,
        Math.round(x + layout.positions[i] + glyphBitmap.glyphOffsetX),
        Math.round(y - baseline + glyphBitmap.glyphOffsetY),
        glyphBitmap.glyphDrawWidth,
        glyphBitmap.glyphDrawHeight,
      );
      context.restore();
    }
    return true;
  }
  getScratchCanvas(width, height) {
    if (this._scratchCanvas == null) {
      this._scratchCanvas = createCanvasSurface(width, height);
      this._scratchContext = this._scratchCanvas != null ? getCanvasContext2d(this._scratchCanvas) : null;
    }
    return this._scratchCanvas == null
      ? null
      : ((this._scratchCanvas.width !== width || this._scratchCanvas.height !== height) &&
          ((this._scratchCanvas.width = width), (this._scratchCanvas.height = height)),
        this._scratchCanvas);
  }
  resolveParsedFont(options) {
    let weight = options.bold ? "700" : "400";
    let style = options.italic ? "italic" : "normal";
    let parsedFont = getParsedFont(options.fontFamily, weight, style);
    if (parsedFont != null) return parsedFont;
    if (isVolterFontFamily(options.fontFamily)) {
      if (options.fontFamily.trim().toLowerCase() === "volter bold") return getParsedFont("Volter", "700", style);
      if (options.bold) return getParsedFont("Volter Bold", "400", style);
    }
    return null;
  }
  layoutGlyphAdvances(text, options, parsedFont) {
    let glyphs = parsedFont.stringToGlyphs(text);
    let scale = options.fontSize / Math.max(1, parsedFont.unitsPerEm);
    let positions = [];
    let penX = 0;
    for (let i = 0; i < glyphs.length; i++) {
      positions.push(Math.round(penX));
      penX += (glyphs[i].advanceWidth ?? parsedFont.unitsPerEm) * scale;
      if (i + 1 < glyphs.length) {
        penX += options.letterSpacing;
      }
    }
    return { positions, width: Math.max(0, Math.round(penX)) };
  }
  getGlyphScale(options) {
    return Math.max(1 / PixelFontRenderer.GLYPH_RASTER_SIZE, options.fontSize / PixelFontRenderer.GLYPH_RASTER_SIZE);
  }
  unscaleLineMetrics(metrics, glyphScale) {
    return {
      ascent: metrics.ascent / glyphScale,
      descent: metrics.descent / glyphScale,
      lineGap: metrics.lineGap / glyphScale,
      lineHeight: metrics.lineHeight / glyphScale,
      baseline: metrics.baseline / glyphScale,
    };
  }
  measurePathWidth(commands) {
    let minX = Number.POSITIVE_INFINITY;
    let maxX = Number.NEGATIVE_INFINITY;
    for (let command of commands)
      if (typeof command.x == "number") {
        minX = Math.min(minX, command.x);
        maxX = Math.max(maxX, command.x);
      }
    return !Number.isFinite(minX) || !Number.isFinite(maxX) ? 0 : Math.max(0, maxX - minX);
  }
  getGlyphBitmap(character, glyph, parsedFont, options, lineMetrics, unitScale, haloEnabled) {
    let glyphScale = this.getGlyphScale(options);
    let path = glyph.getPath(0, 0, PixelFontRenderer.GLYPH_RASTER_SIZE);
    let advanceWidth = Math.max(1, Math.round((glyph.advanceWidth ?? parsedFont.unitsPerEm) * unitScale));
    let glyphWidth = Math.max(advanceWidth, Math.ceil(this.measurePathWidth(path.commands)));
    let padding = haloEnabled ? 2 : 1;
    let baseline = Math.round(lineMetrics.baseline);
    let lineHeight = Math.max(1, Math.ceil(lineMetrics.lineHeight));
    let glyphCacheKey = this.createGlyphCacheKey(
      character,
      options,
      glyphWidth,
      lineHeight,
      baseline,
      padding,
      haloEnabled,
    );
    let cachedBitmap = PixelFontRenderer._glyphBitmapCache.get(glyphCacheKey);
    if (cachedBitmap != null) {
      PixelFontRenderer._glyphBitmapCache.delete(glyphCacheKey);
      PixelFontRenderer._glyphBitmapCache.set(glyphCacheKey, cachedBitmap);
      return cachedBitmap;
    }
    let width = Math.max(1, glyphWidth + padding * 2);
    let height = Math.max(1, lineHeight + padding * 2);
    let scratchCanvas = this.getScratchCanvas(width, height);
    let scratchContext = this._scratchContext;
    if (scratchCanvas == null || scratchContext == null) return null;
    scratchContext.clearRect(0, 0, width, height);
    scratchContext.imageSmoothingEnabled = false;
    let imageData = scratchContext.createImageData(width, height);
    this.rasterizeGlyphPath(imageData, path.commands, padding, baseline + padding);
    thresholdGlyphCoverage(imageData, options.color, {
      threshold: options.bold ? 88 : 104,
      haloAlpha: Math.round(0.3 * 255),
      cornerHalo: haloEnabled,
    });
    let canvasSurface = createCanvasSurface(width, height);
    let canvasContext2d = getCanvasContext2d(canvasSurface);
    if (canvasSurface == null || canvasContext2d == null) return null;
    canvasContext2d.putImageData(imageData, 0, 0);
    let bitmap = {
      surface: canvasSurface,
      glyphOffsetX: -(padding * glyphScale),
      glyphOffsetY: -(padding * glyphScale),
      glyphDrawWidth: Math.max(1, Math.round(width * glyphScale)),
      glyphDrawHeight: Math.max(1, Math.round(height * glyphScale)),
    };
    PixelFontRenderer._glyphBitmapCache.set(glyphCacheKey, bitmap);
    this.trimGlyphCache();
    return bitmap;
  }
  createGlyphCacheKey(character, options, glyphWidth, lineHeight, baseline, padding, haloEnabled) {
    return [
      normalizeFontFamily(options.fontFamily),
      options.bold ? "700" : "400",
      options.italic ? "italic" : "normal",
      Math.round(options.fontSize),
      options.color >>> 0,
      haloEnabled ? "halo" : "solid",
      glyphWidth,
      lineHeight,
      baseline,
      padding,
      character,
    ].join("|");
  }
  trimGlyphCache() {
    for (; PixelFontRenderer._glyphBitmapCache.size > PixelFontRenderer.GLYPH_CACHE_LIMIT;) {
      let value = PixelFontRenderer._glyphBitmapCache.keys().next().value;
      if (typeof value != "string") break;
      PixelFontRenderer._glyphBitmapCache.delete(value);
    }
  }
  rasterizeGlyphPath(imageData, commands, offsetX, offsetY) {
    let contours = this.pathCommandsToContours(commands);
    if (contours.length === 0) return;
    let data = imageData.data;
    let width = imageData.width;
    let height = imageData.height;
    for (let i = 0; i < height; i++)
      for (let j = 0; j < width; j++) {
        let pointX = j + 0.5 - offsetX;
        let pointY = i + 0.5 - offsetY;
        if (this.isPointInContours(pointX, pointY, contours)) {
          data[(i * width + j) * 4 + 3] = 255;
        }
      }
  }
  pathCommandsToContours(commands) {
    let contours = [];
    let contour = [];
    let flushContour = __name(() => {
      if (contour.length > 0) {
        contours.push(contour);
        contour = [];
      }
    }, "flushContour");
    for (let command of commands) {
      if (command.type === "M") {
        flushContour();
        contour.push({ x: command.x ?? 0, y: command.y ?? 0 });
        continue;
      }
      if (command.type === "L") {
        contour.push({ x: command.x ?? 0, y: command.y ?? 0 });
        continue;
      }
      if (command.type === "Z") {
        flushContour();
      }
    }
    flushContour();
    return contours;
  }
  isPointInContours(x, y, contours) {
    let inside = false;
    for (let contour of contours)
      if (this.isPointInContour(x, y, contour)) {
        inside = !inside;
      }
    return inside;
  }
  isPointInContour(x, y, contour) {
    let inside = false;
    for (
      let currentIndex = 0, previousIndex = contour.length - 1;
      currentIndex < contour.length;
      previousIndex = currentIndex++
    ) {
      let current = contour[currentIndex];
      let previous = contour[previousIndex];
      if (
        current.y > y != previous.y > y &&
        x < ((previous.x - current.x) * (y - current.y)) / (previous.y - current.y || Number.EPSILON) + current.x
      ) {
        inside = !inside;
      }
    }
    return inside;
  }
};
