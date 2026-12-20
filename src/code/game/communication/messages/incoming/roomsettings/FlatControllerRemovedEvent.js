var FlatControllerRemovedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatControllerRemovedEvent");
  }
  constructor(callback) {
    super(callback, FlatControllerRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
