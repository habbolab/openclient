var PollOfferEvent = class extends CoreMessageEvent {
  static {
    __name(this, "PollOfferEvent");
  }
  constructor(callback) {
    super(callback, PollOfferParser);
  }
  getParser() {
    return this._parser;
  }
};
