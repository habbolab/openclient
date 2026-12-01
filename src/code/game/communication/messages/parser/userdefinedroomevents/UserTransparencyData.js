var UserTransparencyData = class {
  static {
    __name(this, "UserTransparencyData");
  }
  _roomIndex;
  _transparency;
  _allowClickThrough;
  _easingMode;
  constructor(e, t, r, a) {
    this._roomIndex = e | 0;
    this._transparency = t | 0;
    this._allowClickThrough = !!r;
    this._easingMode = a | 0;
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
