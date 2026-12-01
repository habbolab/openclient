var FlatControllerAddedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatControllerAddedEvent");
  }
  constructor(e) {
    super(e, FlatControllerAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
