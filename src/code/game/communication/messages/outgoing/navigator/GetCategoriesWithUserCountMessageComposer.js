var GetCategoriesWithUserCountMessageComposer = class {
  static {
    __name(this, "GetCategoriesWithUserCountMessageComposer");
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
