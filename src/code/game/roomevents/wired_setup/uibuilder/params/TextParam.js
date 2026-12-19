var TextParam = class TextParam {
  constructor(e, t = false, r = 0, a = false, s = null) {
    this._mode = e;
    this._r360d4c3653c298 = t;
    this._maxLines = r;
    this._rc72866605c270a = a;
    this._alignment = s;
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
    return this._r360d4c3653c298;
  }
  get maxLines() {
    return this._maxLines;
  }
  get underline() {
    return this._rc72866605c270a;
  }
  get alignment() {
    return this._alignment;
  }
  get fontSize() {
    return this._fontSize;
  }
  set fontSize(e) {
    this._fontSize = e;
  }
  get textColor() {
    return this._textColor;
  }
  set textColor(e) {
    this._textColor = e;
  }
};
