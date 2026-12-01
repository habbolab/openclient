var MoveObjectMessageComposer = class {
  static {
    __name(this, "MoveObjectMessageComposer");
  }
  constructor(e, t, r, a) {
    this._objectId = e;
    this._x = t;
    this._y = r;
    this._direction = a;
  }
  getMessageArray() {
    return [this._objectId, this._x, this._y, this._direction];
  }
  dispose() {}
};
