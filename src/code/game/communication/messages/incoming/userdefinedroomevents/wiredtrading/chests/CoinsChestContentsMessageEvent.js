var CoinsChestContentsMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CoinsChestContentsMessageEvent");
  }
  constructor(e) {
    super(e, CoinsChestContentsMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
