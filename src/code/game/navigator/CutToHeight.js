var CutToHeight = class {
  static {
    __name(this, "CutToHeight");
  }
  _value = "";
  _text = null;
  _maxHeight = 0;
  test(length) {
    return this._text == null
      ? false
      : ((this._text.text = `${this._value.substring(0, length)}...`), this._text.textHeight > this._maxHeight);
  }
  beforeSearch(value, text, maxHeight) {
    this._value = value;
    this._text = text;
    this._maxHeight = maxHeight;
  }
};
