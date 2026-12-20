var UpdateHomeRoomMessageComposer = class {
  static {
    __name(this, "UpdateHomeRoomMessageComposer");
  }
  _data = [];
  constructor(roomId) {
    this._data.push(roomId);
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
