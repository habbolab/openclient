var CantConnectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CantConnectMessageEvent");
  }
  constructor(e) {
    super(e, CantConnectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
