var GetCustomRoomFilterMessageComposer = class {
  static {
    __name(this, "GetCustomRoomFilterMessageComposer");
  }
  _array = [];
  constructor(roomId) {
    this._array.push(roomId);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = [];
  }
  get disposed() {
    return false;
  }
};
