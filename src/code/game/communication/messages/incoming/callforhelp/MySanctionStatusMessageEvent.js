var MySanctionStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "MySanctionStatusMessageEvent");
  }
  constructor(e) {
    super(e, MySanctionStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
