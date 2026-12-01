var GetUserNftWardrobeMessageComposer = class {
  static {
    __name(this, "GetUserNftWardrobeMessageComposer");
  }
  _array = [];
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
