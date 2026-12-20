var UserTransparencyData = class {
  static {
    __name(this, "UserTransparencyData");
  }
  _roomIndex;
  _transparency;
  _allowClickThrough;
  _easingMode;
  constructor(roomIndex, transparency, allowClickThrough, easingMode) {
    this._roomIndex = roomIndex | 0;
    this._transparency = transparency | 0;
    this._allowClickThrough = !!allowClickThrough;
    this._easingMode = easingMode | 0;
  }
  get roomIndex() {
    return this._roomIndex;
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
