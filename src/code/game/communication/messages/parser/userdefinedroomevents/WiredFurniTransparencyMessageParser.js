var WiredFurniTransparencyMessageParser = class {
  static {
    __name(this, "WiredFurniTransparencyMessageParser");
  }
  _furniIds = null;
  _transparency = 0;
  _allowClickThrough = false;
  _easingMode = 0;
  flush() {
    this._furniIds = [];
    this._transparency = 0;
    this._allowClickThrough = false;
    this._easingMode = 0;
    return true;
  }
  parse(wrapper) {
    let count = wrapper.readInteger();
    if (count < 0) return false;
    this._furniIds = [];
    for (let i = 0; i < count; i++) this._furniIds.push(wrapper.readInteger());
    this._transparency = wrapper.readInteger();
    this._allowClickThrough = wrapper.readBoolean();
    this._easingMode = wrapper.readInteger();
    return true;
  }
  get furniIds() {
    return this._furniIds;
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
