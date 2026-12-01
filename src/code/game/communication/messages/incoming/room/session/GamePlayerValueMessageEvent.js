var GamePlayerValueMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GamePlayerValueMessageEvent");
  }
  constructor(e) {
    super(e, GamePlayerValueMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
