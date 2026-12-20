var PlaceBotMessageComposer = class {
  static {
    __name(this, "PlaceBotMessageComposer");
  }
  constructor(botId, x, y) {
    this._botId = botId;
    this._x = x;
    this._y = y;
  }
  getMessageArray() {
    return [this._botId, this._x, this._y];
  }
  dispose() {}
};
