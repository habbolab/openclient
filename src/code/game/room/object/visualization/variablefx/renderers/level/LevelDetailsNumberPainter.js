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
  createRenderPlan(e, t, r) {
    let a = Math.max(0, r | 0);
    let plan = this.createPlan("full:" + e + "/" + t, [e, "/", t]);
    if (plan.width <= a) return plan;
    let plan2 = this.createPlan("current:" + e, [e]);
    return plan2.width <= a ? plan2 : this.createTruncatedCurrentPlan(e, a);
  }
  draw(variableFxBitmapComposer, t, r, a) {
    let s = r;
    for (let o of t.parts) {
      variableFxBitmapComposer.drawLayer(this.getTextBitmap(o.text), s, a, BlendMode.NORMAL, 255);
      s += (o.width | 0) + LevelDetailsNumberPainter.GLYPH_SPACING_X;
    }
  }
  dispose() {
    for (let e in this._textBitmapCache) this._textBitmapCache[e]?.dispose();
    this._textBitmapCache = {};
  }
  createTruncatedCurrentPlan(e, t) {
    for (let i = e.length; i > 0; i--) {
      let s = e.substr(0, i);
      let plan = this.createPlan("truncated:" + s + "...", [s, "..."]);
      if (plan.width <= t) return plan;
    }
    let plan = this.createPlan("truncated:...", ["..."]);
    return plan.width <= t ? plan : { key: "empty", parts: [], width: 0 };
  }
  createPlan(key, t) {
    let r = [];
    for (let a of t)
      if (a.length > 0) {
        r.push({ text: a, width: this.measureText(a) });
      }
    return { key, parts: r, width: this.measureParts(r) };
  }
  measureParts(e) {
    let t = 0;
    let r = 0;
    for (let a of e) {
      t += a.width | 0;
      r++;
    }
    return r === 0 ? 0 : t + LevelDetailsNumberPainter.GLYPH_SPACING_X * (r - 1);
  }
  measureText(e) {
    let t = this.resolveGlyphs(e);
    let r = 0;
    if (t.length === 0) return 0;
    for (let a of t) r += a.width | 0;
    return r + LevelDetailsNumberPainter.GLYPH_SPACING_X * (t.length - 1);
  }
  getTextBitmap(e) {
    let t = this._textBitmapCache[e];
    if (t != null) return t;
    t = new BitmapData(Math.max(1, this.measureText(e)), LevelDetailsNumberPainter.GLYPH_HEIGHT, true, 0);
    t.lock();
    try {
      let variableFxBitmapComposer = new VariableFxBitmapComposer(t);
      variableFxBitmapComposer.clear(0);
      this.drawTextGlyphs(variableFxBitmapComposer, e, 0, 0);
    } finally {
      t.unlock();
    }
    this._textBitmapCache[e] = t;
    return t;
  }
  drawTextGlyphs(variableFxBitmapComposer, t, r, a) {
    let s = r;
    for (let o of this.resolveGlyphs(t)) {
      variableFxBitmapComposer.drawLayer(
        this._numbers,
        s - (o.sourceX | 0),
        a,
        BlendMode.NORMAL,
        255,
        new VariableFxClipRect(s, a, o.width, LevelDetailsNumberPainter.GLYPH_HEIGHT),
      );
      s += (o.width | 0) + LevelDetailsNumberPainter.GLYPH_SPACING_X;
    }
  }
  resolveGlyphs(e) {
    let t = [];
    let r = 0;
    for (; r < e.length;) {
      if (e.substr(r, 3) === "...") {
        t.push(LevelDetailsNumberPainter.GLYPHS["..."]);
        r += 3;
        continue;
      }
      let a = LevelDetailsNumberPainter.GLYPHS[e.charAt(r)];
      if (a != null) {
        t.push(a);
      }
      r++;
    }
    return t;
  }
};
