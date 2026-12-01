var GetNftCreditsMessageComposer = class {
  static {
    __name(this, "GetNftCreditsMessageComposer");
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
