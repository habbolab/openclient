var RemoveBotFromFlatMessageComposer = class {
  static {
    __name(this, "RemoveBotFromFlatMessageComposer");
  }
  constructor(botId) {
    this._botId = botId;
  }
  getMessageArray() {
    return [this._botId];
  }
  dispose() {}
};
