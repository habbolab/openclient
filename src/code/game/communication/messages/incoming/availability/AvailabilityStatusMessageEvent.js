var AvailabilityStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvailabilityStatusMessageEvent");
  }
  constructor(e) {
    super(e, AvailabilityStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
