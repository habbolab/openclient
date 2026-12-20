var RoomNetworkOpenConnectionMessageComposer = class {
  static {
    __name(this, "RoomNetworkOpenConnectionMessageComposer");
  }
  _array = [];
  constructor(roomId, homeRoomId) {
    this._array.push(roomId);
    this._array.push(homeRoomId);
  }
  getMessageArray() {
    return this._array ?? [];
  }
  dispose() {
    this._array = null;
  }
  get disposed() {
    return false;
  }
};
