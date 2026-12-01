var OpenConnectionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenConnectionMessageEvent");
  }
  constructor(e) {
    super(e, OpenConnectionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
