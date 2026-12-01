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
  parse(e) {
    let t = e.readInteger();
    if (t < 0) return false;
    this._furniIds = [];
    for (let r = 0; r < t; r++) this._furniIds.push(e.readInteger());
    this._transparency = e.readInteger();
    this._allowClickThrough = e.readBoolean();
    this._easingMode = e.readInteger();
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
