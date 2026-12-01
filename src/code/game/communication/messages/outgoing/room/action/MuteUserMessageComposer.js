var MuteUserMessageComposer = class {
  static {
    __name(this, "MuteUserMessageComposer");
  }
  constructor(e, t, r = 0) {
    this._userId = e;
    this._muteMinutes = t;
    this._roomId = r;
  }
  _roomId;
  getMessageArray() {
    return [this._userId, this._roomId, this._muteMinutes];
  }
  dispose() {}
};
