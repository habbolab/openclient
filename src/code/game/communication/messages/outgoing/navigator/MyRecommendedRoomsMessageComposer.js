var MyRecommendedRoomsMessageComposer = class {
  static {
    __name(this, "MyRecommendedRoomsMessageComposer");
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
