var DirectSMSClubBuyAvailableMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DirectSMSClubBuyAvailableMessageEvent");
  }
  constructor(callback) {
    super(callback, DirectSMSClubBuyAvailableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
