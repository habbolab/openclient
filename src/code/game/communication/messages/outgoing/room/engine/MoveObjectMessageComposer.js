var MoveObjectMessageComposer = class {
  static {
    __name(this, "MoveObjectMessageComposer");
  }
  constructor(objectId, x, y, direction) {
    this._objectId = objectId;
    this._x = x;
    this._y = y;
    this._direction = direction;
  }
  getMessageArray() {
    return [this._objectId, this._x, this._y, this._direction];
  }
  dispose() {}
};
