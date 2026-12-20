var FurniTransparencyData = class {
  static {
    __name(this, "FurniTransparencyData");
  }
  _furniId;
  _transparency;
  _allowClickThrough;
  _easingMode;
  constructor(furniId, transparency, allowClickThrough, easingMode) {
    this._furniId = furniId | 0;
    this._transparency = transparency | 0;
    this._allowClickThrough = !!allowClickThrough;
    this._easingMode = easingMode | 0;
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
