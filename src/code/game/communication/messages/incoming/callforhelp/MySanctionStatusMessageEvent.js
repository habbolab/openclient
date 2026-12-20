var MySanctionStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MySanctionStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, MySanctionStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
