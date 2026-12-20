var MoveAvatarMessageComposer = class {
  static {
    __name(this, "MoveAvatarMessageComposer");
  }
  constructor(x, y) {
    this._x = x;
    this._y = y;
  }
  getMessageArray() {
    return [this._x, this._y];
  }
  dispose() {}
};
