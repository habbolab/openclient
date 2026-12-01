var GetGiftMessageComposer = class {
  static {
    __name(this, "GetGiftMessageComposer");
  }
  static NO_ISSUE_ID = -1;
  _array = [];
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._array;
  }
  dispose() {
    this._array = [];
  }
};
