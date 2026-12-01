var WiredContractContentsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredContractContentsMessageEvent");
  }
  constructor(e) {
    super(e, WiredContractContentsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
