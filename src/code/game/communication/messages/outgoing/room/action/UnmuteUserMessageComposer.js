var UnmuteUserMessageComposer = class {
  static {
    __name(this, "UnmuteUserMessageComposer");
  }
  constructor(userId, roomId = 0) {
    this._userId = userId;
    this._roomId = roomId;
  }
  _roomId;
  getMessageArray() {
    return [this._userId, this._roomId];
  }
  dispose() {}
};
