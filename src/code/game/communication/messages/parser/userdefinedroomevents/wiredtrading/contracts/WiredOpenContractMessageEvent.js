var WiredOpenContractMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredOpenContractMessageEvent");
  }
  constructor(callback) {
    super(callback, WiredOpenContractMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
