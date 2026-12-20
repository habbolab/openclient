var GetOfficialRoomsMessageComposer = class {
  static {
    __name(this, "GetOfficialRoomsMessageComposer");
  }
  _data = [];
  constructor(adIndex = 0) {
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
