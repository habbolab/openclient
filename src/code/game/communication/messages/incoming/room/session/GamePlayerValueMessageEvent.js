var GamePlayerValueMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GamePlayerValueMessageEvent");
  }
  constructor(callback) {
    super(callback, GamePlayerValueMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
