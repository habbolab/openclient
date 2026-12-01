var GetBannedUsersFromRoomMessageComposer = class {
  static {
    __name(this, "GetBannedUsersFromRoomMessageComposer");
  }
  _array = [];
  constructor(e) {
    this._array.push(e);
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
