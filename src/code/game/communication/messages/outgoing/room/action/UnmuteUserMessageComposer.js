var UnmuteUserMessageComposer = class {
  static {
    __name(this, "UnmuteUserMessageComposer");
  }
  constructor(e, t = 0) {
    this._userId = e;
    this._roomId = t;
  }
  _roomId;
  getMessageArray() {
    return [this._userId, this._roomId];
  }
  dispose() {}
};
