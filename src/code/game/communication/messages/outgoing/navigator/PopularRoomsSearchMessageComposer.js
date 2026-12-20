var PopularRoomsSearchMessageComposer = class {
  static {
    __name(this, "PopularRoomsSearchMessageComposer");
  }
  _data = [];
  constructor(searchParam, adIndex) {
    this._data.push(searchParam);
    this._data.push(adIndex);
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
