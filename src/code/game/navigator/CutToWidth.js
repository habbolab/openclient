var CutToWidth = class {
  static {
    __name(this, "CutToWidth");
  }
  _value = "";
  _text = null;
  _maxWidth = 0;
  test(e) {
    return this._text == null
      ? false
      : ((this._text.text = `${this._value.substring(0, e)}...`), this._text.textWidth > this._maxWidth);
  }
  beforeSearch(e, t, r) {
    this._value = e;
    this._text = t;
    this._maxWidth = r;
  }
};
