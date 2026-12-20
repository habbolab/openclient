var WiredContractUpdateResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredContractUpdateResultMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredContractUpdateResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
