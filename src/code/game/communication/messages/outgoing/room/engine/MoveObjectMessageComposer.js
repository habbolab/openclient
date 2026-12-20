var MoveObjectMessageComposer = class {
  static {
    __name(this, "MoveObjectMessageComposer");
  }
  constructor(objectId, t, r, direction) {
    this._objectId = objectId;
    this._x = t;
    this._y = r;
    this._direction = direction;
  }
  getMessageArray() {
    return [this._objectId, this._x, this._y, this._direction];
  }
  dispose() {}
};
