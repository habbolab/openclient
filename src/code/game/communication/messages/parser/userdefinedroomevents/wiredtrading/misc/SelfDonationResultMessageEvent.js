var SelfDonationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SelfDonationResultMessageEvent");
  }
  constructor(e) {
    super(e, SelfDonationResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
