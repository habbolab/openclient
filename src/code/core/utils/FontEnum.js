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
  static isSystemFont(e) {
    return this._systemFonts.getValue(e) != null;
  }
  static isEmbeddedFont(e) {
    return this._embeddedFonts.getValue(e) != null;
  }
  static get systemFonts() {
    return this._systemFonts;
  }
  static get embeddedFonts() {
    return this._embeddedFonts;
  }
  static registerFont(e) {
    FlashFont.registerFont(e);
    let qualifiedClassName = getQualifiedClassName(e);
    let r = FlashFont.enumerateFonts(false);
    let a = null;
    for (let i = r.length; i > 0; i--) {
      let o = r[i - 1] ?? null;
      if (o != null && getQualifiedClassName(o) === qualifiedClassName) {
        a = o;
        break;
      }
    }
    if (a == null) {
      a = new FlashFont(qualifiedClassName, FlashFont.EMBEDDED, FlashFont.REGULAR);
    }
    this._embeddedFonts.add(a.fontName, a);
    return a;
  }
  static refresh() {
    let e = FlashFont.enumerateFonts(false);
    for (let t of e) {
      let value = this._embeddedFonts.getValue(t.fontName);
      if (value == null || value.fontType !== t.fontType || value.fontStyle !== t.fontStyle) {
        this._embeddedFonts.add(t.fontName, t);
      }
    }
  }
  static init() {
    if (!this._init) {
      let e = FlashFont.enumerateFonts(true);
      let t = FlashFont.enumerateFonts(false);
      for (let r of e)
        if (!t.includes(r)) {
          this._systemFonts.add(r.fontName, r);
        }
      this._init = true;
    }
  }
};
