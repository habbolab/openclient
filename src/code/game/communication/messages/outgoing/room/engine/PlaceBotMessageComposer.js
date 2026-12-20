var PlaceBotMessageComposer = class {
  static {
    __name(this, "PlaceBotMessageComposer");
  }
  constructor(botId, t, r) {
    this._botId = botId;
    this._x = t;
    this._y = r;
  }
  getMessageArray() {
    return [this._botId, this._x, this._y];
  }
  dispose() {}
};
