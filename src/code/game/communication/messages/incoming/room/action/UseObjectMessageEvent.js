var UseObjectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "UseObjectMessageEvent");
  }
  constructor(e) {
    super(e, UseObjectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
