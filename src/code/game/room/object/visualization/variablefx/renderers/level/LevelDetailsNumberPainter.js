var LevelDetailsNumberPainter = class LevelDetailsNumberPainter {
  static {
    __name(this, "LevelDetailsNumberPainter");
  }
  static GLYPH_HEIGHT = 9;
  static GLYPH_SPACING_X = -1;
  static GLYPHS = {
    0: { sourceX: 0, width: 7 },
    1: { sourceX: 8, width: 4 },
    2: { sourceX: 13, width: 7 },
    3: { sourceX: 21, width: 7 },
    4: { sourceX: 29, width: 7 },
    5: { sourceX: 37, width: 7 },
    6: { sourceX: 45, width: 7 },
    7: { sourceX: 53, width: 7 },
    8: { sourceX: 61, width: 7 },
    9: { sourceX: 69, width: 7 },
    "/": { sourceX: 77, width: 12 },
    "...": { sourceX: 90, width: 8 },
  };
  _numbers;
  _textBitmapCache = {};
  constructor(numbers) {
    this._numbers = numbers;
  }
  createRenderPlan(currentText, maxText, maxWidth) {
    let availableWidth = Math.max(0, maxWidth | 0);
    let plan = this.createPlan("full:" + currentText + "/" + maxText, [currentText, "/", maxText]);
    if (plan.width <= availableWidth) return plan;
    let currentOnlyPlan = this.createPlan("current:" + currentText, [currentText]);
    return currentOnlyPlan.width <= availableWidth
      ? currentOnlyPlan
      : this.createTruncatedCurrentPlan(currentText, availableWidth);
  }
  draw(variableFxBitmapComposer, renderPlan, x, y) {
    let partX = x;
    for (let part of renderPlan.parts) {
      variableFxBitmapComposer.drawLayer(this.getTextBitmap(part.text), partX, y, BlendMode.NORMAL, 255);
      partX += (part.width | 0) + LevelDetailsNumberPainter.GLYPH_SPACING_X;
    }
  }
  dispose() {
    for (let text in this._textBitmapCache) this._textBitmapCache[text]?.dispose();
    this._textBitmapCache = {};
  }
  createTruncatedCurrentPlan(currentText, availableWidth) {
    for (let i = currentText.length; i > 0; i--) {
      let truncatedText = currentText.substr(0, i);
      let plan = this.createPlan("truncated:" + truncatedText + "...", [truncatedText, "..."]);
      if (plan.width <= availableWidth) return plan;
    }
    let plan = this.createPlan("truncated:...", ["..."]);
    return plan.width <= availableWidth ? plan : { key: "empty", parts: [], width: 0 };
  }
  createPlan(key, texts) {
    let parts = [];
    for (let text of texts)
      if (text.length > 0) {
        parts.push({ text, width: this.measureText(text) });
      }
    return { key, parts, width: this.measureParts(parts) };
  }
  measureParts(parts) {
    let totalWidth = 0;
    let count = 0;
    for (let part of parts) {
      totalWidth += part.width | 0;
      count++;
    }
    return count === 0 ? 0 : totalWidth + LevelDetailsNumberPainter.GLYPH_SPACING_X * (count - 1);
  }
  measureText(text) {
    let glyphs = this.resolveGlyphs(text);
    let totalWidth = 0;
    if (glyphs.length === 0) return 0;
    for (let glyph of glyphs) totalWidth += glyph.width | 0;
    return totalWidth + LevelDetailsNumberPainter.GLYPH_SPACING_X * (glyphs.length - 1);
  }
  getTextBitmap(text) {
    let bitmapData = this._textBitmapCache[text];
    if (bitmapData != null) return bitmapData;
    bitmapData = new BitmapData(Math.max(1, this.measureText(text)), LevelDetailsNumberPainter.GLYPH_HEIGHT, true, 0);
    bitmapData.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(bitmapData);
      variableFxBitmapComposer.clear(0);
      this.drawTextGlyphs(variableFxBitmapComposer, text, 0, 0);
    } finally {
      bitmapData.unlock();
    }
    this._textBitmapCache[text] = bitmapData;
    return bitmapData;
  }
  drawTextGlyphs(variableFxBitmapComposer, text, x, y) {
    let glyphX = x;
    for (let glyph of this.resolveGlyphs(text)) {
      variableFxBitmapComposer.drawLayer(
        this._numbers,
        glyphX - (glyph.sourceX | 0),
        y,
        BlendMode.NORMAL,
        255,
        new VariableFxClipRect(glyphX, y, glyph.width, LevelDetailsNumberPainter.GLYPH_HEIGHT),
      );
      glyphX += (glyph.width | 0) + LevelDetailsNumberPainter.GLYPH_SPACING_X;
    }
  }
  resolveGlyphs(text) {
    let glyphs = [];
    let index = 0;
    for (; index < text.length;) {
      if (text.substr(index, 3) === "...") {
        glyphs.push(LevelDetailsNumberPainter.GLYPHS["..."]);
        index += 3;
        continue;
      }
      let glyph = LevelDetailsNumberPainter.GLYPHS[text.charAt(index)];
      if (glyph != null) {
        glyphs.push(glyph);
      }
      index++;
    }
    return glyphs;
  }
};
