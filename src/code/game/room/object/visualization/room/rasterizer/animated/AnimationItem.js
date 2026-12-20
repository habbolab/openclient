var AnimationItem = class {
  constructor(e, t, r, a, texture) {
    this.texture = texture;
    this._startX = Number.isNaN(e) ? 0 : e;
    this._startY = Number.isNaN(t) ? 0 : t;
    this._itemSpeedX = Number.isNaN(r) ? 0 : r;
    this._itemSpeedY = Number.isNaN(a) ? 0 : a;
  }
  static {
    __name(this, "AnimationItem");
  }
  _startX;
  _startY;
  _itemSpeedX;
  _itemSpeedY;
  dispose() {}
  getPosition(e, t, r, a, s) {
    let o = this._startX;
    let d = this._startY;
    if (r > 0) {
      o += ((this._itemSpeedX / r) * s) / 1e3;
    }
    if (a > 0) {
      d += ((this._itemSpeedY / a) * s) / 1e3;
    }
    return new FlashPoint((o % 1) * e, (d % 1) * t);
  }
};
