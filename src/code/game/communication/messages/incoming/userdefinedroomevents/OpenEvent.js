var OpenEvent = class extends CoreMessageEvent {
  static {
    __name(this, "OpenEvent");
  }
  constructor(callback) {
    super(callback, OpenMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
