var OpenEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenEvent");
  }
  constructor(e) {
    super(e, OpenMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
