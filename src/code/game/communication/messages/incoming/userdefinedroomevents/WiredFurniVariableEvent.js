var WiredFurniVariableEvent = class extends CoreMessageEvent {
  static {
    __name(this, "WiredFurniVariableEvent");
  }
  constructor(callback) {
    super(callback, WiredFurniVariableMessageParser);
  }
  getParser() {
    return this._parser;
  }
};
