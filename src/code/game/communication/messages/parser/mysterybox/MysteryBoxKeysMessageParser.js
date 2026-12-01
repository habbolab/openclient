var MysteryBoxKeysMessageParser = class {
  static {
    __name(this, "MysteryBoxKeysMessageParser");
  }
  _boxColor = null;
  _keyColor = null;
  flush() {
    this._boxColor = null;
    this._keyColor = null;
    return true;
  }
  parse(e) {
    this._boxColor = e.readString();
    this._keyColor = e.readString();
    return true;
  }
  get boxColor() {
    return this._boxColor;
  }
  get keyColor() {
    return this._keyColor;
  }
};
