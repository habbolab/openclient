var FurniTransparencyData = class {
  static {
    __name(this, "FurniTransparencyData");
  }
  _furniId;
  _transparency;
  _allowClickThrough;
  _easingMode;
  constructor(e, t, r, a) {
    this._furniId = e | 0;
    this._transparency = t | 0;
    this._allowClickThrough = !!r;
    this._easingMode = a | 0;
  }
  get furniId() {
    return this._furniId;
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
