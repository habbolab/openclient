var CutToHeight = class {
  static {
    __name(this, "CutToHeight");
  }
  _value = "";
  _text = null;
  _maxHeight = 0;
  test(e) {
    return this._text == null
      ? false
      : ((this._text.text = `${this._value.substring(0, e)}...`), this._text.textHeight > this._maxHeight);
  }
  beforeSearch(e, t, r) {
    this._value = e;
    this._text = t;
    this._maxHeight = r;
  }
};
