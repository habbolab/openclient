var OpenConnectionMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenConnectionMessageEvent");
  }
  constructor(callback) {
    super(callback, OpenConnectionMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
