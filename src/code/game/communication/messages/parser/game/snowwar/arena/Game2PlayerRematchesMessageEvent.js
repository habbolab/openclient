var Game2PlayerRematchesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "Game2PlayerRematchesMessageEvent");
  }
  constructor(callback) {
    super(callback, Game2PlayerRematchesMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
