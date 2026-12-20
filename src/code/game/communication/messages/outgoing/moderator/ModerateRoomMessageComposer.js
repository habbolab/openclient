var ModerateRoomMessageComposer = class {
  static {
    __name(this, "ModerateRoomMessageComposer");
  }
  _data = [];
  constructor(roomId, lockDoor, changeTitle, kickUsers) {
    this._data.push(roomId);
    this._data.push(lockDoor ? 1 : 0);
    this._data.push(changeTitle ? 1 : 0);
    this._data.push(kickUsers ? 1 : 0);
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
