var DirectionalOffsetData = class {
  static {
    __name(this, "DirectionalOffsetData");
  }
  _offsetX = new Map();
  _offsetY = new Map();
  getOffsetX(direction, defaultValue) {
    return this._offsetX.get(direction) ?? defaultValue;
  }
  getOffsetY(direction, defaultValue) {
    return this._offsetY.get(direction) ?? defaultValue;
  }
  setOffset(direction, offsetX, offsetY) {
    this._offsetX.set(direction, offsetX);
    this._offsetY.set(direction, offsetY);
  }
};
