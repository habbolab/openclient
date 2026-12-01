var MyRoomHistorySearchMessageComposer = class {
  static {
    __name(this, "MyRoomHistorySearchMessageComposer");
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
