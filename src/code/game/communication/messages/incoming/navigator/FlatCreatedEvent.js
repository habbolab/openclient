var FlatCreatedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatCreatedEvent");
  }
  constructor(callback) {
    super(callback, FlatCreatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
