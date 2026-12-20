var CutToWidth = class {
  static {
    __name(this, "CutToWidth");
  }
  _value = "";
  _text = null;
  _maxWidth = 0;
  test(length) {
    return this._text == null
      ? false
      : ((this._text.text = `${this._value.substring(0, length)}...`), this._text.textWidth > this._maxWidth);
  }
  beforeSearch(value, text, maxWidth) {
    this._value = value;
    this._text = text;
    this._maxWidth = maxWidth;
  }
};
