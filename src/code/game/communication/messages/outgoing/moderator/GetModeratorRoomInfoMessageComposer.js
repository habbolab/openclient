var GetModeratorRoomInfoMessageComposer = class {
  static {
    __name(this, "GetModeratorRoomInfoMessageComposer");
  }
  _data = [];
  constructor(flatId) {
    this._data.push(flatId);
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
