var AvailabilityTimeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvailabilityTimeMessageEvent");
  }
  constructor(e) {
    super(e, AvailabilityTimeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
