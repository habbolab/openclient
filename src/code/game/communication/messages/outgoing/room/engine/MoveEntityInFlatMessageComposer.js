var MoveEntityInFlatMessageComposer = class {
  static {
    __name(this, "MoveEntityInFlatMessageComposer");
  }
  constructor(userIndex, x, y, direction) {
    this._userIndex = userIndex;
    this._x = x;
    this._y = y;
    this._direction = direction;
  }
  getMessageArray() {
    return [this._userIndex, this._x, this._y, this._direction];
  }
  dispose() {}
};
