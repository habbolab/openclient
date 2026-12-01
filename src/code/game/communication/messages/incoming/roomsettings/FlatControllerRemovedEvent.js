var FlatControllerRemovedEvent = class extends CoreMessageEvent {
  static {
    __name(this, "FlatControllerRemovedEvent");
  }
  constructor(e) {
    super(e, FlatControllerRemovedMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
