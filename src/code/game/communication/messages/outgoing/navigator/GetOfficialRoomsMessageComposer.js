var GetOfficialRoomsMessageComposer = class {
  static {
    __name(this, "GetOfficialRoomsMessageComposer");
  }
  _data = [];
  constructor(e = 0) {
    this._data.push(e);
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
