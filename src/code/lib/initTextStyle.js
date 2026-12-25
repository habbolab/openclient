function convertV7Tov8Style(style) {
  let legacyStyle = style;
  if (typeof legacyStyle.dropShadow == "boolean" && legacyStyle.dropShadow) {
    let defaultDropShadow = PixiTextStyleRef.defaultDropShadow;
    style.dropShadow = {
      alpha: legacyStyle.dropShadowAlpha ?? defaultDropShadow.alpha,
      angle: legacyStyle.dropShadowAngle ?? defaultDropShadow.angle,
      blur: legacyStyle.dropShadowBlur ?? defaultDropShadow.blur,
      color: legacyStyle.dropShadowColor ?? defaultDropShadow.color,
      distance: legacyStyle.dropShadowDistance ?? defaultDropShadow.distance,
    };
  }
  if (legacyStyle.strokeThickness !== void 0) {
    deprecation(v8_0_0, "strokeThickness is now a part of stroke");
    let stroke = legacyStyle.stroke;
    let strokeStyle = {};
    if (ColorClass.isColorLike(stroke)) strokeStyle.color = stroke;
    else if (stroke instanceof PixiFillGradient || stroke instanceof FillPattern) strokeStyle.fill = stroke;
    else if (Object.hasOwnProperty.call(stroke, "color") || Object.hasOwnProperty.call(stroke, "fill"))
      strokeStyle = stroke;
    else throw new Error("Invalid stroke value.");
    style.stroke = { ...strokeStyle, width: legacyStyle.strokeThickness };
  }
  if (Array.isArray(legacyStyle.fillGradientStops)) {
    deprecation(v8_0_0, "gradient fill is now a fill pattern: `new FillGradient(...)`");
    if (!Array.isArray(legacyStyle.fill) || legacyStyle.fill.length === 0)
      throw new Error("Invalid fill value. Expected an array of colors for gradient fill.");
    if (legacyStyle.fill.length !== legacyStyle.fillGradientStops.length) {
      warn("The number of fill colors must match the number of fill gradient stops.");
    }
    let pixiFillGradient = new PixiFillGradient({ start: { x: 0, y: 0 }, end: { x: 0, y: 1 }, textureSpace: "local" });
    let stopOffsets = legacyStyle.fillGradientStops.slice();
    let stopColors = legacyStyle.fill.map((color) => ColorClass.shared.setValue(color).toNumber());
    stopOffsets.forEach((stopOffset, stopIndex) => {
      pixiFillGradient.addColorStop(stopOffset, stopColors[stopIndex]);
    });
    style.fill = { fill: pixiFillGradient };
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
    constructor(style = {}) {
      super();
      this.uid = uid("textStyle");
      this._tick = 0;
      this._cachedFontString = null;
      convertV7Tov8Style(style);
      if (style instanceof PixiTextStyleClass) {
        style = style._toObject();
      }
      let mergedStyle = { ...PixiTextStyleClass.defaultTextStyle, ...style };
      for (let key in mergedStyle) {
        let property = key;
        this[property] = mergedStyle[key];
      }
      this._tagStyles = style.tagStyles ?? void 0;
      this.update();
      this._tick = 0;
    }
    get align() {
      return this._align;
    }
    set align(align) {
      if (this._align !== align) {
        this._align = align;
        this.update();
      }
    }
    get breakWords() {
      return this._breakWords;
    }
    set breakWords(breakWords) {
      if (this._breakWords !== breakWords) {
        this._breakWords = breakWords;
        this.update();
      }
    }
    get dropShadow() {
      return this._dropShadow;
    }
    set dropShadow(dropShadow) {
      if (this._dropShadow !== dropShadow) {
        if (dropShadow !== null && typeof dropShadow == "object") {
          this._dropShadow = this._createProxy({ ...PixiTextStyleClass.defaultDropShadow, ...dropShadow });
        } else {
          this._dropShadow = dropShadow ? this._createProxy({ ...PixiTextStyleClass.defaultDropShadow }) : null;
        }
        this.update();
      }
    }
    get fontFamily() {
      return this._fontFamily;
    }
    set fontFamily(fontFamily) {
      if (this._fontFamily !== fontFamily) {
        this._fontFamily = fontFamily;
        this.update();
      }
    }
    get fontSize() {
      return this._fontSize;
    }
    set fontSize(fontSize) {
      if (this._fontSize !== fontSize) {
        if (typeof fontSize == "string") {
          this._fontSize = parseInt(fontSize, 10);
        } else {
          this._fontSize = fontSize;
        }
        this.update();
      }
    }
    get fontStyle() {
      return this._fontStyle;
    }
    set fontStyle(fontStyle) {
      if (this._fontStyle !== fontStyle) {
        this._fontStyle = fontStyle.toLowerCase();
        this.update();
      }
    }
    get fontVariant() {
      return this._fontVariant;
    }
    set fontVariant(fontVariant) {
      if (this._fontVariant !== fontVariant) {
        this._fontVariant = fontVariant;
        this.update();
      }
    }
    get fontWeight() {
      return this._fontWeight;
    }
    set fontWeight(fontWeight) {
      if (this._fontWeight !== fontWeight) {
        this._fontWeight = fontWeight;
        this.update();
      }
    }
    get leading() {
      return this._leading;
    }
    set leading(leading) {
      if (this._leading !== leading) {
        this._leading = leading;
        this.update();
      }
    }
    get letterSpacing() {
      return this._letterSpacing;
    }
    set letterSpacing(letterSpacing) {
      if (this._letterSpacing !== letterSpacing) {
        this._letterSpacing = letterSpacing;
        this.update();
      }
    }
    get lineHeight() {
      return this._lineHeight;
    }
    set lineHeight(lineHeight) {
      if (this._lineHeight !== lineHeight) {
        this._lineHeight = lineHeight;
        this.update();
      }
    }
    get padding() {
      return this._padding;
    }
    set padding(padding) {
      if (this._padding !== padding) {
        this._padding = padding;
        this.update();
      }
    }
    get filters() {
      return this._filters;
    }
    set filters(filters) {
      if (this._filters !== filters) {
        this._filters = Object.freeze(filters);
        this.update();
      }
    }
    get trim() {
      return this._trim;
    }
    set trim(trim) {
      if (this._trim !== trim) {
        this._trim = trim;
        this.update();
      }
    }
    get textBaseline() {
      return this._textBaseline;
    }
    set textBaseline(textBaseline) {
      if (this._textBaseline !== textBaseline) {
        this._textBaseline = textBaseline;
        this.update();
      }
    }
    get whiteSpace() {
      return this._whiteSpace;
    }
    set whiteSpace(whiteSpace) {
      if (this._whiteSpace !== whiteSpace) {
        this._whiteSpace = whiteSpace;
        this.update();
      }
    }
    get wordWrap() {
      return this._wordWrap;
    }
    set wordWrap(wordWrap) {
      if (this._wordWrap !== wordWrap) {
        this._wordWrap = wordWrap;
        this.update();
      }
    }
    get wordWrapWidth() {
      return this._wordWrapWidth;
    }
    set wordWrapWidth(wordWrapWidth) {
      if (this._wordWrapWidth !== wordWrapWidth) {
        this._wordWrapWidth = wordWrapWidth;
        this.update();
      }
    }
    get fill() {
      return this._originalFill;
    }
    set fill(originalFill) {
      if (originalFill !== this._originalFill) {
        this._originalFill = originalFill;
        if (this._isFillStyle(originalFill)) {
          this._originalFill = this._createProxy({ ...GraphicsContextExport.defaultFillStyle, ...originalFill }, () => {
            this._fill = toFillStyle({ ...this._originalFill }, GraphicsContextExport.defaultFillStyle);
          });
        }
        this._fill = toFillStyle(originalFill === 0 ? "black" : originalFill, GraphicsContextExport.defaultFillStyle);
        this.update();
      }
    }
    get stroke() {
      return this._originalStroke;
    }
    set stroke(originalStroke) {
      if (originalStroke !== this._originalStroke) {
        this._originalStroke = originalStroke;
        if (this._isFillStyle(originalStroke)) {
          this._originalStroke = this._createProxy(
            { ...GraphicsContextExport.defaultStrokeStyle, ...originalStroke },
            () => {
              this._stroke = toStrokeStyle({ ...this._originalStroke }, GraphicsContextExport.defaultStrokeStyle);
            },
          );
        }
        this._stroke = toStrokeStyle(originalStroke, GraphicsContextExport.defaultStrokeStyle);
        this.update();
      }
    }
    get tagStyles() {
      return this._tagStyles;
    }
    set tagStyles(tagStyles) {
      if (this._tagStyles !== tagStyles) {
        this._tagStyles = tagStyles ?? void 0;
        this.update();
      }
    }
    update() {
      this._tick++;
      this._cachedFontString = null;
      this.emit("update", this);
    }
    reset() {
      let defaultTextStyle = PixiTextStyleClass.defaultTextStyle;
      for (let key in defaultTextStyle) this[key] = defaultTextStyle[key];
    }
    assign(style) {
      for (let key in style) {
        let property = key;
        this[property] = style[key];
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
      let filterPadding = 0;
      if (this._filters) for (let i = 0; i < this._filters.length; i++) filterPadding += this._filters[i].padding;
      return Math.max(this._padding, filterPadding);
    }
    destroy(options = false) {
      this.removeAllListeners();
      if (typeof options == "boolean" ? options : options?.texture) {
        let destroySource = typeof options == "boolean" ? options : options?.textureSource;
        if (this._fill?.texture) {
          this._fill.texture.destroy(destroySource);
        }
        if (this._originalFill?.texture) {
          this._originalFill.texture.destroy(destroySource);
        }
        if (this._stroke?.texture) {
          this._stroke.texture.destroy(destroySource);
        }
        if (this._originalStroke?.texture) {
          this._originalStroke.texture.destroy(destroySource);
        }
      }
      this._fill = null;
      this._stroke = null;
      this.dropShadow = null;
      this._originalStroke = null;
      this._originalFill = null;
    }
    _createProxy(initialValues, onChange) {
      return new Proxy(initialValues, {
        set: __name((target, key, value) => {
          target[key] === value || ((target[key] = value), onChange?.(key, value), this.update());
          return true;
        }, "set"),
      });
    }
    _isFillStyle(value) {
      return (
        (value ?? null) !== null &&
        !(ColorClass.isColorLike(value) || value instanceof PixiFillGradient || value instanceof FillPattern)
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
