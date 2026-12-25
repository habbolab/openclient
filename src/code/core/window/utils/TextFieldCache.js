var TextFieldCache = class TextFieldCache {
  static {
    __name(this, "TextFieldCache");
  }
  static _textFieldCache = new HabboMap();
  static _instance = new TextFieldCache();
  static onTextStyleChanged = __name((...args) => {
    for (let textField of this._textFieldCache.getValues()) textField.dispose();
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
    for (let textField of TextFieldCache._textFieldCache.getValues()) textField.dispose();
    TextFieldCache._textFieldCache.reset();
    TextFieldCache._instance = null;
    this._disposed = true;
  }
  static getTextFieldByStyle(textStyle) {
    if (textStyle == null) {
      textStyle = TextStyleManager.getStyle(TextStyleManager.REGULAR);
    }
    if (textStyle == null) return new TextField();
    let textField = this._textFieldCache.getValue(textStyle.name) ?? null;
    if (textField != null) return textField;
    textField = new TextField();
    let textFormat = textField.defaultTextFormat.clone();
    textFormat.font = textStyle.fontFamily;
    textFormat.size = textStyle.fontSize;
    textFormat.color = textStyle.color;
    textFormat.bold = textStyle.fontWeight === FontStyleName.BOLD ? true : null;
    textFormat.italic = textStyle.fontStyle === FontStyleName.ITALIC ? true : null;
    textFormat.underline = textStyle.textDecoration === TextStyle.UNDERLINE ? true : null;
    textFormat.indent = textStyle.textIndent;
    textFormat.leading = textStyle.leading;
    textFormat.kerning = textStyle.kerning;
    textFormat.letterSpacing = textStyle.letterSpacing;
    textField.antiAliasType =
      textStyle.antiAliasType === AntiAliasType.NORMAL ? AntiAliasType.NORMAL : AntiAliasType.ADVANCED;
    textField.gridFitType = GridFitType.PIXEL;
    textField.sharpness = textStyle.sharpness ? Number(textStyle.sharpness) : 0;
    textField.thickness = textStyle.thickness ? Number(textStyle.thickness) : 0;
    if (!textStyle.fontWeight) {
      textFormat.bold = false;
    }
    if (!textStyle.fontStyle) {
      textFormat.italic = false;
    }
    if (!textStyle.textDecoration) {
      textFormat.underline = false;
    }
    if (!textStyle.textIndent) {
      textFormat.indent = 0;
    }
    if (!textStyle.leading) {
      textFormat.leading = 0;
    }
    if (!textStyle.kerning) {
      textFormat.kerning = false;
    }
    if (!textStyle.letterSpacing) {
      textFormat.letterSpacing = 0;
    }
    if (!textStyle.antiAliasType) {
      textField.antiAliasType = AntiAliasType.ADVANCED;
    }
    textField.autoSize = TextFieldAutoSize.LEFT;
    textField.setTextFormat(textFormat);
    textField.embedFonts = textFormat.font != null ? FontEnum.isEmbeddedFont(textFormat.font) : false;
    textField.defaultTextFormat = textFormat;
    this._textFieldCache.setProperty(textStyle.name, textField);
    return textField;
  }
  static getTextFieldByStyleName(styleName) {
    let style = TextStyleManager.getStyle(styleName);
    return style == null ? null : this.getTextFieldByStyle(style);
  }
};
