var WiredUserTransparencyMessageParser = class {
  static {
    __name(this, "WiredUserTransparencyMessageParser");
  }
  _roomIndices = null;
  _transparency = 0;
  _allowClickThrough = false;
  _easingMode = 0;
  flush() {
    this._roomIndices = [];
    this._transparency = 0;
    this._allowClickThrough = false;
    this._easingMode = 0;
    return true;
  }
  parse(e) {
    let t = e.readInteger();
    if (t < 0) return false;
    this._roomIndices = [];
    for (let r = 0; r < t; r++) this._roomIndices.push(e.readInteger());
    this._transparency = e.readInteger();
    this._allowClickThrough = e.readBoolean();
    this._easingMode = e.readInteger();
    return true;
  }
  get roomIndices() {
    return this._roomIndices;
  }
  get transparency() {
    return this._transparency;
  }
  get allowClickThrough() {
    return this._allowClickThrough;
  }
  get easingMode() {
    return this._easingMode;
  }
};
