var AvailabilityStatusMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvailabilityStatusMessageEvent");
  }
  constructor(callback) {
    super(callback, AvailabilityStatusMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
