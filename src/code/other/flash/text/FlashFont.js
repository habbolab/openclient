var FlashFont = class FlashFont {
  constructor(e = "", t = FlashFont.DEVICE, r = FlashFont.REGULAR) {
    this.fontName = e;
    this.fontType = t;
    this.fontStyle = r;
  }
  static {
    __name(this, "Font");
  }
  static EMBEDDED = "embedded";
  static DEVICE = "device";
  static REGULAR = "regular";
  static _registeredFonts = [];
  static registerFont(e) {
    let t = new e();
    if (t instanceof FlashFont && !this._registeredFonts.includes(t)) {
      this._registeredFonts.push(t);
    }
  }
  static enumerateFonts(e = false) {
    return e ? this._registeredFonts.slice() : this._registeredFonts.filter((t) => t.fontType !== FlashFont.DEVICE);
  }
  hasGlyphs(e) {
    return true;
  }
};
