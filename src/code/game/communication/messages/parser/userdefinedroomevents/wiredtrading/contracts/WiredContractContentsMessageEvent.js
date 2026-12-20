var WiredContractContentsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredContractContentsMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredContractContentsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
