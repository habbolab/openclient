var RemoveOwnRoomRightsRoomMessageComposer = class {
  static {
    __name(this, "RemoveOwnRoomRightsRoomMessageComposer");
  }
  _data = [];
  constructor(e) {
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
