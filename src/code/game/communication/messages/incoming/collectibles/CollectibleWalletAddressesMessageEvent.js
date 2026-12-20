var CollectibleWalletAddressesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleWalletAddressesMessageEvent");
  }
  constructor(callback) {
    super(callback, CollectibleWalletAddressesMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
