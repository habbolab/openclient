var FontEnum = class {
  static {
    __name(this, "FontEnum");
  }
  static _systemFonts = new HabboMap();
  static _embeddedFonts = new HabboMap();
  static _init = false;
  static {
    this.init();
  }
  static isSystemFont(fontName) {
    return this._systemFonts.getValue(fontName) != null;
  }
  static isEmbeddedFont(fontName) {
    return this._embeddedFonts.getValue(fontName) != null;
  }
  static get systemFonts() {
    return this._systemFonts;
  }
  static get embeddedFonts() {
    return this._embeddedFonts;
  }
  static registerFont(fontClass) {
    FlashFont.registerFont(fontClass);
    let qualifiedClassName = getQualifiedClassName(fontClass);
    let enumeratedFonts = FlashFont.enumerateFonts(false);
    let registeredFont = null;
    for (let i = enumeratedFonts.length; i > 0; i--) {
      let font = enumeratedFonts[i - 1] ?? null;
      if (font != null && getQualifiedClassName(font) === qualifiedClassName) {
        registeredFont = font;
        break;
      }
    }
    if (registeredFont == null) {
      registeredFont = new FlashFont(qualifiedClassName, FlashFont.EMBEDDED, FlashFont.REGULAR);
    }
    this._embeddedFonts.add(registeredFont.fontName, registeredFont);
    return registeredFont;
  }
  static refresh() {
    let fonts = FlashFont.enumerateFonts(false);
    for (let font of fonts) {
      let value = this._embeddedFonts.getValue(font.fontName);
      if (value == null || value.fontType !== font.fontType || value.fontStyle !== font.fontStyle) {
        this._embeddedFonts.add(font.fontName, font);
      }
    }
  }
  static init() {
    if (!this._init) {
      let allFonts = FlashFont.enumerateFonts(true);
      let embeddedFonts = FlashFont.enumerateFonts(false);
      for (let font of allFonts)
        if (!embeddedFonts.includes(font)) {
          this._systemFonts.add(font.fontName, font);
        }
      this._init = true;
    }
  }
};
