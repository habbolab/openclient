var GetBannedUsersFromRoomMessageComposer = class {
  static {
    __name(this, "GetBannedUsersFromRoomMessageComposer");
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
