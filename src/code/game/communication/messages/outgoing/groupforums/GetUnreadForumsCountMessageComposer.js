var GetUnreadForumsCountMessageComposer = class {
  static {
    __name(this, "GetUnreadForumsCountMessageComposer");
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
