var MoveEntityInFlatMessageComposer = class {
  static {
    __name(this, "MoveEntityInFlatMessageComposer");
  }
  constructor(userIndex, t, r, direction) {
    this._userIndex = userIndex;
    this._x = t;
    this._y = r;
    this._direction = direction;
  }
  getMessageArray() {
    return [this._userIndex, this._x, this._y, this._direction];
  }
  dispose() {}
};
