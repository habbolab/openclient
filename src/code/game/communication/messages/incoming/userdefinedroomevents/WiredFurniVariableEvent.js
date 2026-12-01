var WiredFurniVariableEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniVariableEvent");
  }
  constructor(e) {
    super(e, WiredFurniVariableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
