var RoomAdEventTabAdClickedComposer = class {
  static {
    __name(this, "RoomAdEventTabAdClickedComposer");
  }
  _data = [];
  constructor(flatId, roomAdName, roomAdExpiresInMin) {
    this._data.push(flatId);
    this._data.push(roomAdName);
    this._data.push(roomAdExpiresInMin);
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
