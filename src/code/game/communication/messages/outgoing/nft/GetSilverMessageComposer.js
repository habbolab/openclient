var GetSilverMessageComposer = class {
  static {
    __name(this, "GetSilverMessageComposer");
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
