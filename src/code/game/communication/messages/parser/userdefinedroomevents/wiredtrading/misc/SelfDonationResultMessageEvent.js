var SelfDonationResultMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "SelfDonationResultMessageEvent");
  }
  constructor(callback) {
    super(callback, SelfDonationResultMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
