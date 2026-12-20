var CoinsChestContentsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CoinsChestContentsMessageEvent");
  }
  constructor(callback) {
    super(callback, CoinsChestContentsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
