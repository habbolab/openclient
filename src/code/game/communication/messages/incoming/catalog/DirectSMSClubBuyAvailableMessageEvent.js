var DirectSMSClubBuyAvailableMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "DirectSMSClubBuyAvailableMessageEvent");
  }
  constructor(e) {
    super(e, DirectSMSClubBuyAvailableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
