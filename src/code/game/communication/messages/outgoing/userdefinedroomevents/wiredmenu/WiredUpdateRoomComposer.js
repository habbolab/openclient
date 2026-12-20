var WiredUpdateRoomComposer = class {
  static {
    __name(this, "WiredUpdateRoomComposer");
  }
  _data = [];
  constructor(rollback) {
    this._data.push(rollback);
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
