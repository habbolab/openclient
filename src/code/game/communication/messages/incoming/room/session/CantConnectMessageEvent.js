var CantConnectMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CantConnectMessageEvent");
  }
  constructor(callback) {
    super(callback, CantConnectMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
