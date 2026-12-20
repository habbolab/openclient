var GetRoomChatlogMessageComposer = class {
  static {
    __name(this, "GetRoomChatlogMessageComposer");
  }
  _data = [];
  constructor(roomType, roomId) {
    this._data.push(roomType);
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
