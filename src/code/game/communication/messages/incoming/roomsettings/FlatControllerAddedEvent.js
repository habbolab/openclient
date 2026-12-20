var FlatControllerAddedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatControllerAddedEvent");
  }
  constructor(callback) {
    super(callback, FlatControllerAddedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
