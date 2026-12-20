var AvailabilityTimeMessageEvent = class extends CoreMessageEvent {
  static {
    __name(this, "AvailabilityTimeMessageEvent");
  }
  constructor(callback) {
    super(callback, AvailabilityTimeMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
