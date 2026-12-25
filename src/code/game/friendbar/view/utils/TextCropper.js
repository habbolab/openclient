var TextCropper = class {
  static {
    __name(this, "TextCropper");
  }
  _disposed = false;
  _textField;
  _tailText = "...";
  _cropMarginWidth = 20;
  constructor() {
    this._textField = new TextField();
    this._textField.autoSize = TextFieldAutoSize.LEFT;
    this._textField.antiAliasType = AntiAliasType.ADVANCED;
    this._textField.gridFitType = GridFitType.PIXEL;
  }
  get disposed() {
    return this._disposed;
  }
  dispose() {
    if (!this._disposed) {
      this._textField = null;
      this._disposed = true;
    }
  }
  crop(textWindow) {
    if (this._textField == null) return;
    let defaultTextFormat = this._textField.defaultTextFormat;
    defaultTextFormat.font = textWindow.fontFace;
    defaultTextFormat.size = textWindow.fontSize;
    defaultTextFormat.bold = textWindow.bold;
    defaultTextFormat.italic = textWindow.italic;
    this._textField.setTextFormat(defaultTextFormat);
    this._textField.text = textWindow.getLineText(0);
    if (this._textField.textWidth > textWindow.width) {
      let charIndexAtPoint = this._textField.getCharIndexAtPoint(
        textWindow.width - this._cropMarginWidth,
        this._textField.textHeight / 2,
      );
      if (charIndexAtPoint >= 0) {
        textWindow.text = textWindow.text.slice(0, charIndexAtPoint) + this._tailText;
      }
    }
  }
};
