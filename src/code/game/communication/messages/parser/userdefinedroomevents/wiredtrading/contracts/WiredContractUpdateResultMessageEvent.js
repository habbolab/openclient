var WiredContractUpdateResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredContractUpdateResultMessageEvent");
  }
  constructor(e) {
    super(e, WiredContractUpdateResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
