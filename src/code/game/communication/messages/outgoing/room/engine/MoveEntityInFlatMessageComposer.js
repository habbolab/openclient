var MoveEntityInFlatMessageComposer = class {
  static {
    __name(this, "MoveEntityInFlatMessageComposer");
  }
  constructor(e, t, r, a) {
    this._userIndex = e;
    this._x = t;
    this._y = r;
    this._direction = a;
  }
  getMessageArray() {
    return [this._userIndex, this._x, this._y, this._direction];
  }
  dispose() {}
};
