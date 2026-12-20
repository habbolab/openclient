var FlashFont = class FlashFont {
  constructor(fontName = "", fontType = FlashFont.DEVICE, fontStyle = FlashFont.REGULAR) {
    this.fontName = fontName;
    this.fontType = fontType;
    this.fontStyle = fontStyle;
  }
  static {
    __name(this, "Font");
  }
  static EMBEDDED = "embedded";
  static DEVICE = "device";
  static REGULAR = "regular";
  static _registeredFonts = [];
  static registerFont(fontClass) {
    let font = new fontClass();
    if (font instanceof FlashFont && !this._registeredFonts.includes(font)) {
      this._registeredFonts.push(font);
    }
  }
  static enumerateFonts(includeDeviceFonts = false) {
    return includeDeviceFonts
      ? this._registeredFonts.slice()
      : this._registeredFonts.filter((font) => font.fontType !== FlashFont.DEVICE);
  }
  hasGlyphs(text) {
    return true;
  }
};
