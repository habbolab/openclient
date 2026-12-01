var MyFrequentRoomHistorySearchMessageComposer = class {
  static {
    __name(this, "MyFrequentRoomHistorySearchMessageComposer");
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
