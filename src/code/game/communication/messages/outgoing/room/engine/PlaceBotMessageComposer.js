var PlaceBotMessageComposer = class {
  static {
    __name(this, "PlaceBotMessageComposer");
  }
  constructor(e, t, r) {
    this._botId = e;
    this._x = t;
    this._y = r;
  }
  getMessageArray() {
    return [this._botId, this._x, this._y];
  }
  dispose() {}
};
