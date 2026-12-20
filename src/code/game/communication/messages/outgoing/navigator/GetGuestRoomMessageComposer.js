var GetGuestRoomMessageComposer = class {
  static {
    __name(this, "GetGuestRoomMessageComposer");
  }
  _data = [];
  constructor(roomId, enterRoom, roomForward) {
    this._data.push(roomId);
    this._data.push(enterRoom ? 1 : 0);
    this._data.push(roomForward ? 1 : 0);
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
