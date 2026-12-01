var TextFieldCache = class TextFieldCache {
  static {
    __name(this, "TextFieldCache");
  }
  static _textFieldCache = new HabboMap();
  static _instance = new TextFieldCache();
  static onTextStyleChanged = __name((...e) => {
    for (let t of this._textFieldCache.getValues()) t.dispose();
    this._textFieldCache.reset();
  }, "onTextStyleChanged");
  _disposed = false;
  constructor() {
    if (TextFieldCache._instance == null) {
      TextStyleManager.events.addEventListener?.(FlashEvent.CHANGE, TextFieldCache.onTextStyleChanged);
    }
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    TextStyleManager.events.removeEventListener?.(FlashEvent.CHANGE, TextFieldCache.onTextStyleChanged);
    for (let e of TextFieldCache._textFieldCache.getValues()) e.dispose();
    TextFieldCache._textFieldCache.reset();
    TextFieldCache._instance = null;
    this._disposed = true;
  }
  static getTextFieldByStyle(e) {
    if (e == null) {
      e = TextStyleManager.getStyle(TextStyleManager.REGULAR);
    }
    if (e == null) return new TextField();
    let t = this._textFieldCache.getValue(e.name) ?? null;
    if (t != null) return t;
    t = new TextField();
    let r = t.defaultTextFormat.clone();
    r.font = e.fontFamily;
    r.size = e.fontSize;
    r.color = e.color;
    r.bold = e.fontWeight === FontStyleName.BOLD ? true : null;
    r.italic = e.fontStyle === FontStyleName.ITALIC ? true : null;
    r.underline = e.textDecoration === TextStyle.UNDERLINE ? true : null;
    r.indent = e.textIndent;
    r.leading = e.leading;
    r.kerning = e.kerning;
    r.letterSpacing = e.letterSpacing;
    t.antiAliasType = e.antiAliasType === ___i.NORMAL ? ___i.NORMAL : ___i.ADVANCED;
    t.gridFitType = GridFitType.PIXEL;
    t.sharpness = e.sharpness ? Number(e.sharpness) : 0;
    t.thickness = e.thickness ? Number(e.thickness) : 0;
    if (!e.fontWeight) {
      r.bold = false;
    }
    if (!e.fontStyle) {
      r.italic = false;
    }
    if (!e.textDecoration) {
      r.underline = false;
    }
    if (!e.textIndent) {
      r.indent = 0;
    }
    if (!e.leading) {
      r.leading = 0;
    }
    if (!e.kerning) {
      r.kerning = false;
    }
    if (!e.letterSpacing) {
      r.letterSpacing = 0;
    }
    if (!e.antiAliasType) {
      t.antiAliasType = ___i.ADVANCED;
    }
    t.autoSize = TextFieldAutoSize.LEFT;
    t.setTextFormat(r);
    t.embedFonts = r.font != null ? FontEnum.isEmbeddedFont(r.font) : false;
    t.defaultTextFormat = r;
    this._textFieldCache.setProperty(e.name, t);
    return t;
  }
  static getTextFieldByStyleName(e) {
    let t = TextStyleManager.getStyle(e);
    return t == null ? null : this.getTextFieldByStyle(t);
  }
};
