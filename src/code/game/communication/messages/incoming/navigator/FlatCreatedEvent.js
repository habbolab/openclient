var FlatCreatedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatCreatedEvent");
  }
  constructor(e) {
    super(e, FlatCreatedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
