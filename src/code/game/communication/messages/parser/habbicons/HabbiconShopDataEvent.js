var HabbiconShopDataEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabbiconShopDataEvent");
  }
  constructor(callback) {
    super(callback, HabbiconShopDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
