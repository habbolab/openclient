var RemoveBotFromFlatMessageComposer = class {
  static {
    __name(this, "RemoveBotFromFlatMessageComposer");
  }
  constructor(e) {
    this._botId = e;
  }
  getMessageArray() {
    return [this._botId];
  }
  dispose() {}
};
