var MuteUserMessageComposer = class {
  static {
    __name(this, "MuteUserMessageComposer");
  }
  constructor(userId, muteMinutes, roomId = 0) {
    this._userId = userId;
    this._muteMinutes = muteMinutes;
    this._roomId = roomId;
  }
  _roomId;
  getMessageArray() {
    return [this._userId, this._roomId, this._muteMinutes];
  }
  dispose() {}
};
