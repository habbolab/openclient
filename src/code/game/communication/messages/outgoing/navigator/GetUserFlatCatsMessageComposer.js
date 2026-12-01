var GetUserFlatCatsMessageComposer = class {
  static {
    __name(this, "GetUserFlatCatsMessageComposer");
  }
  _data = [];
  get disposed() {
    return false;
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
