var DirectionalOffsetData = class {
  static {
    __name(this, "DirectionalOffsetData");
  }
  _offsetX = new Map();
  _offsetY = new Map();
  getOffsetX(e, t) {
    return this._offsetX.get(e) ?? t;
  }
  getOffsetY(e, t) {
    return this._offsetY.get(e) ?? t;
  }
  setOffset(e, t, r) {
    this._offsetX.set(e, t);
    this._offsetY.set(e, r);
  }
};
