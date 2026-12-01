var WiredFurnitureTransparencyData = class {
  static {
    __name(this, "WiredFurnitureTransparencyData");
  }
  _transparency;
  _allowClickThrough;
  _easingMode;
  constructor(e, t, r) {
    this._transparency = e | 0;
    this._allowClickThrough = !!t;
    this._easingMode = r | 0;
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
