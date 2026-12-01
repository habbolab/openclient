var GetWardrobeMessageComposer = class {
  static {
    __name(this, "GetWardrobeMessageComposer");
  }
  _data = [];
  dispose() {
    this._data = null;
  }
  getMessageArray() {
    return this._data ?? [];
  }
};
