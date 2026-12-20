var PlayListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PlayListMessageEvent");
  }
  constructor(callback) {
    super(callback, PlayListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
