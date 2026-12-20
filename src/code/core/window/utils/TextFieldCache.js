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
  static getTextFieldByStyle(textStyle) {
    if (textStyle == null) {
      textStyle = TextStyleManager.getStyle(TextStyleManager.REGULAR);
    }
    if (textStyle == null) return new TextField();
    let t = this._textFieldCache.getValue(textStyle.name) ?? null;
    if (t != null) return t;
    t = new TextField();
    let r = t.defaultTextFormat.clone();
    r.font = textStyle.fontFamily;
    r.size = textStyle.fontSize;
    r.color = textStyle.color;
    r.bold = textStyle.fontWeight === FontStyleName.BOLD ? true : null;
    r.italic = textStyle.fontStyle === FontStyleName.ITALIC ? true : null;
    r.underline = textStyle.textDecoration === TextStyle.UNDERLINE ? true : null;
    r.indent = textStyle.textIndent;
    r.leading = textStyle.leading;
    r.kerning = textStyle.kerning;
    r.letterSpacing = textStyle.letterSpacing;
    t.antiAliasType = textStyle.antiAliasType === ___i.NORMAL ? ___i.NORMAL : ___i.ADVANCED;
    t.gridFitType = GridFitType.PIXEL;
    t.sharpness = textStyle.sharpness ? Number(textStyle.sharpness) : 0;
    t.thickness = textStyle.thickness ? Number(textStyle.thickness) : 0;
    if (!textStyle.fontWeight) {
      r.bold = false;
    }
    if (!textStyle.fontStyle) {
      r.italic = false;
    }
    if (!textStyle.textDecoration) {
      r.underline = false;
    }
    if (!textStyle.textIndent) {
      r.indent = 0;
    }
    if (!textStyle.leading) {
      r.leading = 0;
    }
    if (!textStyle.kerning) {
      r.kerning = false;
    }
    if (!textStyle.letterSpacing) {
      r.letterSpacing = 0;
    }
    if (!textStyle.antiAliasType) {
      t.antiAliasType = ___i.ADVANCED;
    }
    t.autoSize = TextFieldAutoSize.LEFT;
    t.setTextFormat(r);
    t.embedFonts = r.font != null ? FontEnum.isEmbeddedFont(r.font) : false;
    t.defaultTextFormat = r;
    this._textFieldCache.setProperty(textStyle.name, t);
    return t;
  }
  static getTextFieldByStyleName(e) {
    let style = TextStyleManager.getStyle(e);
    return style == null ? null : this.getTextFieldByStyle(style);
  }
};
