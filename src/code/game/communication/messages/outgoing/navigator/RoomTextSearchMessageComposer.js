var RoomTextSearchMessageComposer = class {
  static {
    __name(this, "RoomTextSearchMessageComposer");
  }
  _data = [];
  constructor(searchText) {
    this._data.push(searchText);
  }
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
