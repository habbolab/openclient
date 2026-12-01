var PollOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PollOfferEvent");
  }
  constructor(e) {
    super(e, PollOfferParser);
  }
  getParser() {
    return this._parser;
  }
};
