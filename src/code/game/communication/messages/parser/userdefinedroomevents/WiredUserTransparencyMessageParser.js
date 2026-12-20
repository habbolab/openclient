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
  parse(wrapper) {
    let count = wrapper.readInteger();
    if (count < 0) return false;
    this._roomIndices = [];
    for (let i = 0; i < count; i++) this._roomIndices.push(wrapper.readInteger());
    this._transparency = wrapper.readInteger();
    this._allowClickThrough = wrapper.readBoolean();
    this._easingMode = wrapper.readInteger();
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
