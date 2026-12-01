var MyRoomsSearchMessageComposer = class {
  static {
    __name(this, "MyRoomsSearchMessageComposer");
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
