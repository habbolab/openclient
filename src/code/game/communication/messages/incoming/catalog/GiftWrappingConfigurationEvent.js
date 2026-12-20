var GiftWrappingConfigurationEvent = class extends CoreMessageEvent {
  static {
    __name(this, "GiftWrappingConfigurationEvent");
  }
  constructor(callback) {
    super(callback, GiftWrappingConfigurationParser);
  }
  getParser() {
    return this._parser;
  }
};
