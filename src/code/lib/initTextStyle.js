function convertV7Tov8Style(i) {
  let e = i;
  if (typeof e.dropShadow == "boolean" && e.dropShadow) {
    let t = PixiTextStyleRef.defaultDropShadow;
    i.dropShadow = {
      alpha: e.dropShadowAlpha ?? t.alpha,
      angle: e.dropShadowAngle ?? t.angle,
      blur: e.dropShadowBlur ?? t.blur,
      color: e.dropShadowColor ?? t.color,
      distance: e.dropShadowDistance ?? t.distance,
    };
  }
  if (e.strokeThickness !== void 0) {
    deprecation(v8_0_0, "strokeThickness is now a part of stroke");
    let t = e.stroke;
    let r = {};
    if (___a.isColorLike(t)) r.color = t;
    else if (t instanceof PixiFillGradient || t instanceof FillPattern) r.fill = t;
    else if (Object.hasOwnProperty.call(t, "color") || Object.hasOwnProperty.call(t, "fill")) r = t;
    else throw new Error("Invalid stroke value.");
    i.stroke = { ...r, width: e.strokeThickness };
  }
  if (Array.isArray(e.fillGradientStops)) {
    deprecation(v8_0_0, "gradient fill is now a fill pattern: `new FillGradient(...)`");
    if (!Array.isArray(e.fill) || e.fill.length === 0)
      throw new Error("Invalid fill value. Expected an array of colors for gradient fill.");
    if (e.fill.length !== e.fillGradientStops.length) {
      warn("The number of fill colors must match the number of fill gradient stops.");
    }
    let t = new PixiFillGradient({ start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: "local" });
    let r = e.fillGradientStops.slice();
    let a = e.fill.map((s) => ___a.shared.setValue(s).toNumber());
    r.forEach((s, o) => {
      t.addColorStop(s, a[o]);
    });
    i.fill = { fill: t };
  }
}
var PixiTextStyleClass;
var PixiTextStyleRef;
var initTextStyle = __esm(() => {
  "use strict";

  initEventEmitter();
  initColor();
  initUid();
  initDeprecation();
  initWarn();
  initFillGradient();
  initFillPattern();
  initGraphicsContext();
  initToFillStyle();
  initFontStringFromTextStyle();
  PixiTextStyleClass = class PixiTextStyleClass extends EventEmitter {
    static {
      __name(this, "_TextStyle");
    }
    constructor(e = {}) {
      super();
      this.uid = uid("textStyle");
      this._tick = 0;
      this._cachedFontString = null;
      convertV7Tov8Style(e);
      if (e instanceof PixiTextStyleClass) {
        e = e._toObject();
      }
      let a = { ...PixiTextStyleClass.defaultTextStyle, ...e };
      for (let s in a) {
        let o = s;
        this[o] = a[s];
      }
      this._tagStyles = e.tagStyles ?? void 0;
      this.update();
      this._tick = 0;
    }
    get align() {
      return this._align;
    }
    set align(e) {
      if (this._align !== e) {
        this._align = e;
        this.update();
      }
    }
    get breakWords() {
      return this._breakWords;
    }
    set breakWords(e) {
      if (this._breakWords !== e) {
        this._breakWords = e;
        this.update();
      }
    }
    get dropShadow() {
      return this._dropShadow;
    }
    set dropShadow(e) {
      if (this._dropShadow !== e) {
        if (e !== null && typeof e == "object") {
          this._dropShadow = this._createProxy({ ...PixiTextStyleClass.defaultDropShadow, ...e });
        } else {
          this._dropShadow = e ? this._createProxy({ ...PixiTextStyleClass.defaultDropShadow }) : null;
        }
        this.update();
      }
    }
    get fontFamily() {
      return this._fontFamily;
    }
    set fontFamily(e) {
      if (this._fontFamily !== e) {
        this._fontFamily = e;
        this.update();
      }
    }
    get fontSize() {
      return this._fontSize;
    }
    set fontSize(e) {
      if (this._fontSize !== e) {
        if (typeof e == "string") {
          this._fontSize = parseInt(e, 10);
        } else {
          this._fontSize = e;
        }
        this.update();
      }
    }
    get fontStyle() {
      return this._fontStyle;
    }
    set fontStyle(e) {
      if (this._fontStyle !== e) {
        this._fontStyle = e.toLowerCase();
        this.update();
      }
    }
    get fontVariant() {
      return this._fontVariant;
    }
    set fontVariant(e) {
      if (this._fontVariant !== e) {
        this._fontVariant = e;
        this.update();
      }
    }
    get fontWeight() {
      return this._fontWeight;
    }
    set fontWeight(e) {
      if (this._fontWeight !== e) {
        this._fontWeight = e;
        this.update();
      }
    }
    get leading() {
      return this._leading;
    }
    set leading(e) {
      if (this._leading !== e) {
        this._leading = e;
        this.update();
      }
    }
    get letterSpacing() {
      return this._letterSpacing;
    }
    set letterSpacing(e) {
      if (this._letterSpacing !== e) {
        this._letterSpacing = e;
        this.update();
      }
    }
    get lineHeight() {
      return this._lineHeight;
    }
    set lineHeight(e) {
      if (this._lineHeight !== e) {
        this._lineHeight = e;
        this.update();
      }
    }
    get padding() {
      return this._padding;
    }
    set padding(e) {
      if (this._padding !== e) {
        this._padding = e;
        this.update();
      }
    }
    get filters() {
      return this._filters;
    }
    set filters(e) {
      if (this._filters !== e) {
        this._filters = Object.freeze(e);
        this.update();
      }
    }
    get trim() {
      return this._trim;
    }
    set trim(e) {
      if (this._trim !== e) {
        this._trim = e;
        this.update();
      }
    }
    get textBaseline() {
      return this._textBaseline;
    }
    set textBaseline(e) {
      if (this._textBaseline !== e) {
        this._textBaseline = e;
        this.update();
      }
    }
    get whiteSpace() {
      return this._whiteSpace;
    }
    set whiteSpace(e) {
      if (this._whiteSpace !== e) {
        this._whiteSpace = e;
        this.update();
      }
    }
    get wordWrap() {
      return this._wordWrap;
    }
    set wordWrap(e) {
      if (this._wordWrap !== e) {
        this._wordWrap = e;
        this.update();
      }
    }
    get wordWrapWidth() {
      return this._wordWrapWidth;
    }
    set wordWrapWidth(e) {
      if (this._wordWrapWidth !== e) {
        this._wordWrapWidth = e;
        this.update();
      }
    }
    get fill() {
      return this._originalFill;
    }
    set fill(e) {
      if (e !== this._originalFill) {
        this._originalFill = e;
        if (this._isFillStyle(e)) {
          this._originalFill = this._createProxy({ ...GraphicsContextExport.defaultFillStyle, ...e }, () => {
            this._fill = toFillStyle({ ...this._originalFill }, GraphicsContextExport.defaultFillStyle);
          });
        }
        this._fill = toFillStyle(e === 0 ? "black" : e, GraphicsContextExport.defaultFillStyle);
        this.update();
      }
    }
    get stroke() {
      return this._originalStroke;
    }
    set stroke(e) {
      if (e !== this._originalStroke) {
        this._originalStroke = e;
        if (this._isFillStyle(e)) {
          this._originalStroke = this._createProxy({ ...GraphicsContextExport.defaultStrokeStyle, ...e }, () => {
            this._stroke = toStrokeStyle({ ...this._originalStroke }, GraphicsContextExport.defaultStrokeStyle);
          });
        }
        this._stroke = toStrokeStyle(e, GraphicsContextExport.defaultStrokeStyle);
        this.update();
      }
    }
    get tagStyles() {
      return this._tagStyles;
    }
    set tagStyles(e) {
      if (this._tagStyles !== e) {
        this._tagStyles = e ?? void 0;
        this.update();
      }
    }
    update() {
      this._tick++;
      this._cachedFontString = null;
      this.emit("update", this);
    }
    reset() {
      let e = PixiTextStyleClass.defaultTextStyle;
      for (let t in e) this[t] = e[t];
    }
    assign(e) {
      for (let t in e) {
        let r = t;
        this[r] = e[t];
      }
      return this;
    }
    get styleKey() {
      return `${this.uid}-${this._tick}`;
    }
    get _fontString() {
      if (this._cachedFontString === null) {
        this._cachedFontString = fontStringFromTextStyle(this);
      }
      return this._cachedFontString;
    }
    _toObject() {
      return {
        align: this.align,
        breakWords: this.breakWords,
        dropShadow: this._dropShadow ? { ...this._dropShadow } : null,
        fill: this._fill ? { ...this._fill } : void 0,
        fontFamily: this.fontFamily,
        fontSize: this.fontSize,
        fontStyle: this.fontStyle,
        fontVariant: this.fontVariant,
        fontWeight: this.fontWeight,
        leading: this.leading,
        letterSpacing: this.letterSpacing,
        lineHeight: this.lineHeight,
        padding: this.padding,
        stroke: this._stroke ? { ...this._stroke } : void 0,
        textBaseline: this.textBaseline,
        trim: this.trim,
        whiteSpace: this.whiteSpace,
        wordWrap: this.wordWrap,
        wordWrapWidth: this.wordWrapWidth,
        filters: this._filters ? [...this._filters] : void 0,
        tagStyles: this._tagStyles ? { ...this._tagStyles } : void 0,
      };
    }
    clone() {
      return new PixiTextStyleClass(this._toObject());
    }
    _getFinalPadding() {
      let e = 0;
      if (this._filters) for (let t = 0; t < this._filters.length; t++) e += this._filters[t].padding;
      return Math.max(this._padding, e);
    }
    destroy(e = false) {
      this.removeAllListeners();
      if (typeof e == "boolean" ? e : e?.texture) {
        let r = typeof e == "boolean" ? e : e?.textureSource;
        if (this._fill?.texture) {
          this._fill.texture.destroy(r);
        }
        if (this._originalFill?.texture) {
          this._originalFill.texture.destroy(r);
        }
        if (this._stroke?.texture) {
          this._stroke.texture.destroy(r);
        }
        if (this._originalStroke?.texture) {
          this._originalStroke.texture.destroy(r);
        }
      }
      this._fill = null;
      this._stroke = null;
      this.dropShadow = null;
      this._originalStroke = null;
      this._originalFill = null;
    }
    _createProxy(e, t) {
      return new Proxy(e, {
        set: __name((r, a, s) => {
          r[a] === s || ((r[a] = s), t?.(a, s), this.update());
          return true;
        }, "set"),
      });
    }
    _isFillStyle(e) {
      return (
        (e ?? null) !== null && !(___a.isColorLike(e) || e instanceof PixiFillGradient || e instanceof FillPattern)
      );
    }
  };
  PixiTextStyleClass.defaultDropShadow = { alpha: 1, angle: Math.PI / 6, blur: 0, color: "black", distance: 5 };
  PixiTextStyleClass.defaultTextStyle = {
    align: "left",
    breakWords: false,
    dropShadow: null,
    fill: "black",
    fontFamily: "Arial",
    fontSize: 26,
    fontStyle: "normal",
    fontVariant: "normal",
    fontWeight: "normal",
    leading: 0,
    letterSpacing: 0,
    lineHeight: 0,
    padding: 0,
    stroke: null,
    textBaseline: "alphabetic",
    trim: false,
    whiteSpace: "pre",
    wordWrap: false,
    wordWrapWidth: 100,
  };
  PixiTextStyleRef = PixiTextStyleClass;
  __name(convertV7Tov8Style, "convertV7Tov8Style");
});
