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
    this._textField.antiAliasType = ___i.ADVANCED;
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
  crop(e) {
    if (this._textField == null) return;
    let t = this._textField.defaultTextFormat;
    t.font = e.fontFace;
    t.size = e.fontSize;
    t.bold = e.bold;
    t.italic = e.italic;
    this._textField.setTextFormat(t);
    this._textField.text = e.getLineText(0);
    if (this._textField.textWidth > e.width) {
      let r = this._textField.getCharIndexAtPoint(e.width - this._cropMarginWidth, this._textField.textHeight / 2);
      if (r >= 0) {
        e.text = e.text.slice(0, r) + this._tailText;
      }
    }
  }
};
