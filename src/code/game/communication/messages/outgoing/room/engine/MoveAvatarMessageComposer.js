var MoveAvatarMessageComposer = class {
  static {
    __name(this, "MoveAvatarMessageComposer");
  }
  constructor(e, t) {
    this._x = e;
    this._y = t;
  }
  getMessageArray() {
    return [this._x, this._y];
  }
  dispose() {}
};
