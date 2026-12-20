var UnbanUserFromRoomMessageComposer = class {
  static {
    __name(this, "UnbanUserFromRoomMessageComposer");
  }
  _data = [];
  constructor(userId, roomId) {
    this._data.push(userId);
    this._data.push(roomId);
  }
  getMessageArray() {
    return this._data ?? [];
  }
  dispose() {
    this._data = null;
  }
};
