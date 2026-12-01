var PlayListMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PlayListMessageEvent");
  }
  constructor(e) {
    super(e, PlayListMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
