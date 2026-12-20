var RoomAdSearchMessageComposer = class {
  static {
    __name(this, "RoomAdSearchMessageComposer");
  }
  _data = [];
  constructor(adIndex, searchType) {
    this._data.push(adIndex);
    this._data.push(searchType);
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
