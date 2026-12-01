var WiredOpenContractMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredOpenContractMessageEvent");
  }
  constructor(e) {
    super(e, WiredOpenContractMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
