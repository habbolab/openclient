var CollectibleWalletAddressesMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "CollectibleWalletAddressesMessageEvent");
  }
  constructor(e) {
    super(e, CollectibleWalletAddressesMessageEventParser);
  }
  getParser() {
    return this._parser;
  }
};
