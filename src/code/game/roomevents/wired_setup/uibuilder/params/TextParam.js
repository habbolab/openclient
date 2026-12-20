var TextParam = class TextParam {
  constructor(mode, bold = false, maxLines = 0, underline = false, alignment = null) {
    this._mode = mode;
    this._bold = bold;
    this._maxLines = maxLines;
    this._underline = underline;
    this._alignment = alignment;
  }
  static {
    __name(this, "TextParam");
  }
  static NO_COLOR_OVERRIDE = 0;
  static MODE_STRETCH = 0;
  static MODE_MULTILINE = 1;
  static MODE_OVERFLOW = 2;
  static DEFAULT = new TextParam(TextParam.MODE_MULTILINE, false);
  _fontSize = -1;
  _textColor = TextParam.NO_COLOR_OVERRIDE;
  get mode() {
    return this._mode;
  }
  get bold() {
    return this._bold;
  }
  get maxLines() {
    return this._maxLines;
  }
  get underline() {
    return this._underline;
  }
  get alignment() {
    return this._alignment;
  }
  get fontSize() {
    return this._fontSize;
  }
  set fontSize(fontSize) {
    this._fontSize = fontSize;
  }
  get textColor() {
    return this._textColor;
  }
  set textColor(textColor) {
    this._textColor = textColor;
  }
};
