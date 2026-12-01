var GiftWrappingConfigurationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GiftWrappingConfigurationEvent");
  }
  constructor(e) {
    super(e, GiftWrappingConfigurationParser);
  }
  getParser() {
    return this._parser;
  }
};
