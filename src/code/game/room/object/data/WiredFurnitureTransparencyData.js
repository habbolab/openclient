var WiredFurnitureTransparencyData = class {
  static {
    __name(this, "WiredFurnitureTransparencyData");
  }
  _transparency;
  _allowClickThrough;
  _easingMode;
  constructor(transparency, allowClickThrough, easingMode) {
    this._transparency = transparency | 0;
    this._allowClickThrough = !!allowClickThrough;
    this._easingMode = easingMode | 0;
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
