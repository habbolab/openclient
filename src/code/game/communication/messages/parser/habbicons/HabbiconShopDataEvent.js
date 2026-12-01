var HabbiconShopDataEvent = class extends CoreMessageEvent {
  static {
    __name(this, "HabbiconShopDataEvent");
  }
  constructor(e) {
    super(e, HabbiconShopDataMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
